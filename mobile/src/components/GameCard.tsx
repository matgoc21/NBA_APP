import React, {useState} from 'react';
import {Pressable, StyleSheet, Text, View} from 'react-native';
import { Image } from 'expo-image';
import { formatLocalGameTime } from '../utils/time';

export interface TeamSummary {
    id: number;
    nba_id?: number;
    name: string;
    abbreviation: string;
    logo_url?: string;
    score: number | null;
}

export interface Game {
    id: number;
    nba_game_id: string;
    game_date: string;
    game_time_utc?: string | null;
    status: number;
    status_text: string;
    home_team: TeamSummary;
    away_team: TeamSummary;
}

interface GameCardProps {
    game: Game;
    onPress: (game:Game) => void;
}
interface TeamRowProps {
    team: TeamSummary;
    isHome: boolean;
    isWinner: boolean;
    showScore: boolean;
}
function TeamRow({team, isHome, isWinner, showScore}: TeamRowProps) {
    const [logoFailed, setLogoFailed] = useState(false);
    return (
        <View style={styles.teamRow}>
            <View style={styles.teamIdentity}>
                <View style={styles.logoContainer}>
                    {team.logo_url && !logoFailed ? (
                        <Image
                            source={{uri: team.logo_url}}
                            style={styles.logo}
                            contentFit="contain"
                            cachePolicy="memory-disk"
                            transition={150}
                            onError={()=>setLogoFailed(true)}
                        />
                    ) : (
                      <Text style={styles.logoFallbackText}>🏀</Text>    
                    )}
                </View>
                <View style={[styles.abbrBox, isHome && styles.homeAbbrBox]}>
                    <Text style={[styles.abbrText, isHome && styles.homeAbbrText]}>
                        {team.abbreviation}
                    </Text>
                </View>
                <Text 
                style={[styles.teamName, isWinner && styles.winnerText]}
                numberOfLines={1}
                >
                    {team.name}
                </Text>
            </View>
            <Text style={[styles.score, isWinner && styles.winnerText]}>
                {showScore ? (team.score ?? '-') : '-'}
            </Text>
        </View>

    );
}
export function GameCard({game, onPress}: GameCardProps){
    const isLive = game.status === 2;
    const isFinished = game.status === 3;
    const isScheduled = !isLive && !isFinished;
    const showScore = isLive || isFinished;

    const localTime = formatLocalGameTime(
        game.game_time_utc,
        game.game_date,
        game.status_text
    );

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
                <View style={styles.statusGroup}>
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
                    {isScheduled && localTime && (
                        <View style={styles.localTimeBadge}>
                            <Text style={styles.localTimeText}>{localTime}</Text>
                        </View>
                    )}
                </View> 
                <Text style={styles.chevron}>Details ›</Text>   
            </View>

            <TeamRow 
                team={game.away_team}
                isHome={false}
                isWinner={awayWon}
                showScore={showScore}
            />

            <TeamRow
                team={game.home_team}
                isHome={true}
                isWinner={homeWon}
                showScore={showScore}
            />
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
  logoContainer: {
    width: 30,
    height: 30,
    justifyContent: 'center',
    alignItems: 'center',
  },
  logo: {
    width: 28,
    height: 28,
  },
  logoFallbackText: {
    fontSize: 18,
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
    statusGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 6,
    flex: 1,
    marginRight: 8,
  },
  localTimeBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    backgroundColor: '#f8fafc',
    borderWidth: 1,
    borderColor: '#cbd5e1',
  },
  localTimeText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#334155',
  },

});