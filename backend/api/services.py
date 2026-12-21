from datetime import date, datetime, timedelta
from zoneinfo import ZoneInfo
from django.core.cache import cache
from django.utils.dateparse import parse_datetime
from nba_api.stats.endpoints import ScheduleLeagueV2, ScoreboardV3
from .models import Game, Team

def get_current_season_str(ref_date: date) -> str:
    season_year = ref_date.year if ref_date.month > 7 else ref_date.year - 1
    return f"{season_year}-{str(season_year + 1)[-2:]}"

def get_current_week_bounds(ref_date: date | None = None) -> tuple[date, date]:
    today = ref_date or date.today()
    monday = today - timedelta(days=today.weekday())
    sunday = monday + timedelta(days=6)
    return monday, sunday

def sync_current_week_games() -> None:
    """
    Synchronizes games from current week from the NBA API to the database.
    Only runs every 30 minutes due to Redis caching.
    """
    monday, sunday = get_current_week_bounds()
    sync_lock_key = f"schedule_synced_{monday.isoformat()}"

    if cache.get(sync_lock_key):
        return

    season_str = get_current_season_str(monday)

    try:
        raw_schedule = ScheduleLeagueV2(season=season_str).get_dict()
        game_dates = raw_schedule.get("leagueSchedule", {}).get("gameDates", [])
    except Exception as e:
        print(f"Schedule sync error: {e}")
        return

    teams_by_nba_id = {str(t.nba_id): t for t in Team.objects.all()}

    for day_block in game_dates:
        raw_date_str = day_block.get("gameDate", "")[:10]
        try: 
            game_date_obj = datetime.strptime(raw_date_str, "%m/%d/%Y").date()
        except ValueError:
            continue

        if not (monday<= game_date_obj <= sunday):
            continue

        for g in day_block.get("games", []):
            home_id = str(g.get("homeTeam", {}).get("teamId"))
            away_id = str(g.get("awayTeam", {}).get("teamId"))

            home_team = teams_by_nba_id.get(home_id)
            away_team = teams_by_nba_id.get(away_id)

            if not home_team or not away_team:
                continue # in case of out-of-the-league teams?

            raw_utc = g.get("gameDateTimeUTC")
            parsed_utc = parse_datetime(raw_utc) if raw_utc else None

            Game.objects.update_or_create(
                nba_game_id=str(g.get("gameId")),
                defaults={
                    "game_date": game_date_obj,
                    "game_time_utc" : parsed_utc,
                    "home_team": home_team,
                    "away_team": away_team,
                    "status": int(g.get("gameStatus", 1)),
                    "status_text": g.get("gameStatusText", ""),
                    "home_score": g.get("homeTeam", {}).get("score"),
                    "away_score": g.get("awayTeam", {}).get("score"),
                },
            )
    cache.set(sync_lock_key, True, 1800)

def get_live_scores_map() -> dict:
    """
    Fetches current results (cache once for 60s in Redis).
    """
    cache_key = "nba_live_scoreboard"
    live_map = cache.get(cache_key)
    if live_map is not None:
        return live_map
    live_map = {}
    nba_today = datetime.now(ZoneInfo("America/New_York")).strftime("%Y-%m-%d")
    try:
        board = ScoreboardV3(game_date=nba_today).get_dict()
        for g in board.get("scoreboard", {}).get("games", []):
            live_map[str(g["gameId"])] = {
                "status": int(g.get("gameStatus", 1)),
                "status_text": g.get("gameStatusText", ""),
                "game_time_utc": g.get("gameTimeUTC"),
                "home_score": g.get("homeTeam", {}).get("score"),
                "away_score": g.get("awayTeam", {}).get("score"),
            }
        cache.set(cache_key, live_map, 60)
    except Exception as e:
        print(f"Fetching live scoreboard error: {e}")
    return live_map