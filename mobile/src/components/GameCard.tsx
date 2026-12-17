import React from 'react';
import {Pressable, StyleSheet, Text, View} from 'react-native';

export interface TeamSummary {
    id: number;
    name: string;
    abbreviation: string;
    score: number | null;
}

export interface Game {
    id: number;
    nba_game_id: string;
    game_date: string;
    status: number;
    status_text: string;
    home_team: TeamSummary;
    away_team: TeamSummary;
}

interface GameCardProps {
    game: Game;
    onPress: (game:Game) => void;
}

export function GameCard({game, onPress}: GameCardProps){
    const isLive = game.status === 2;
    const isFinished = game.status === 3;
    const showScore = isLive || isFinished;

    const awayScore = game.away_team.score ?? 0;
    const homeScore = game.home_team.score ?? 0;

    const awayWon = isFinished && awayScore > homeScore;
    const homeWon = isFinished && homeScore > awayScore;

    return (
        <Pressable
            onPress={()=>onPress(game)}
            style={({pressed})=> [styles.card, pressed && styles.cardPressed]}
        >
            {/*Upper strip: status label, navigation tip*/}
            <View style={styles.headerRow}>
                <View 
                    style={[
                        styles.badge,
                        isLive
                            ? styles.badgeLive
                            : isFinished
                            ? styles.badgeFinal
                            : styles.badgeScheduled,
                    ]}
                >
                    <Text 
                        style= {[
                            styles.badgeText,
                            isLive 
                                ? styles.badgeTextLive
                                : isFinished
                                ? styles.badgeTextFinal
                                : styles.badgeTextScheduled,
                        ]}
                    >
                        {isLive ? `● LIVE ● ${game.status_text}`: game.status_text || 'Scheduled'}
                    </Text>
                </View> 
                <Text style={styles.chevron}>Details ›</Text>   
            </View>

            {/*Row 1: Away team*/}
            <View style={styles.teamRow}>
                <View style={styles.teamIdentity}>
                    <View style={styles.abbrBox}>
                        <Text style={styles.abbrText}>{game.away_team.abbreviation}</Text>
                    </View>
                    <Text style={[styles.teamName, awayWon && styles.winnerText]}>{game.away_team.name}</Text>

                </View>
                <Text style={[styles.score, awayWon && styles.winnerText]}>
                    {showScore ? (game.away_team.score ?? '-') : '-'}
                </Text>
            </View>

            {/*Row 2: Home Team*/}
            <View style={styles.teamRow}>
                <View style={styles.teamIdentity}>
                    <View style={[styles.abbrBox, styles.homeAbbrBox]}>
                        <Text style={[styles.abbrText, styles.homeAbbrText]}>
                            {game.home_team.abbreviation}
                        </Text>
                    </View>
                    <Text style={[styles.teamName, homeWon && styles.winnerText]}>
                        {game.home_team.name}
                    </Text>
                </View>
                <Text style={[styles.score, homeWon && styles.winnerText]}>
                    {showScore ? (game.home_team.score ?? '-') : '-'}
                </Text>
            </View>
        </Pressable>
    );
}
const styles = StyleSheet.create({
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 14,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    // Cień: shadow* dla iOS/Web, elevation dla Androida
    shadowColor: '#0f172a',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  cardPressed: {
    opacity: 0.75,
    transform: [{ scale: 0.99 }],
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  badgeLive: { backgroundColor: '#fee2e2' },
  badgeFinal: { backgroundColor: '#f1f5f9' },
  badgeScheduled: { backgroundColor: '#e0f2fe' },
  badgeText: { fontSize: 12, fontWeight: '700' },
  badgeTextLive: { color: '#dc2626' },
  badgeTextFinal: { color: '#475569' },
  badgeTextScheduled: { color: '#0369a1' },
  chevron: {
    fontSize: 12,
    color: '#64748b',
    fontWeight: '600',
  },
  teamRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 4,
  },
  teamIdentity: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  abbrBox: {
    width: 42,
    paddingVertical: 4,
    borderRadius: 6,
    backgroundColor: '#f1f5f9',
    alignItems: 'center',
  },
  homeAbbrBox: {
    backgroundColor: '#0f172a',
  },
  abbrText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#334155',
  },
  homeAbbrText: {
    color: '#ffffff',
  },
  teamName: {
    fontSize: 15,
    color: '#334155',
    fontWeight: '500',
  },
  score: {
    fontSize: 18,
    fontWeight: '600',
    color: '#64748b',
    minWidth: 32,
    textAlign: 'right',
  },
  winnerText: {
    color: '#0f172a',
    fontWeight: '800',
  },
});