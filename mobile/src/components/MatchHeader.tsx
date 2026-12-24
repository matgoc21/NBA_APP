import React, {useState} from 'react';
import {StyleSheet, Text, View} from 'react-native';
import {Image} from 'expo-image';
import { formatLocalGameTime } from '../utils/time';

export interface HeaderTeam {
    id: number;
    name: string;
    abbreviation: string;
    logo_url?: string;
    score: number | null;
}

interface MatchHeaderProps {
    awayTeam: HeaderTeam;
    homeTeam: HeaderTeam;
    status: number;
    statusText: string;
    gameDate: string;
    gameTimeUtc?: string | null;
}

function TeamBadge({team, label}: {team: HeaderTeam; label: 'AWAY' | 'HOME'}) {
    const [logoError, setLogoError] = useState(false);

    return (
        <View style={styles.teamSide}>
            <View style={styles.logoWrapper}>
                {team.logo_url && !logoError ? (
                    <Image
                        source={{uri: team.logo_url}}
                        style={styles.logo}
                        contentFit="contain"
                        cachePolicy="memory-disk"
                        onError={() => setLogoError(true)}
                    />
                ) : (
                    <Text style={styles.fallbackEmoji}>🏀</Text>
                )}
            </View>
            <Text style={styles.abbr}>{team.abbreviation}</Text>
            <Text style={styles.teamName} numberOfLines={2}>
                {team.name}
            </Text>
            <Text style={styles.sideLabel}>{label}</Text>
        </View>
    );
}

export function MatchHeader({
    awayTeam,
    homeTeam,
    status,
    statusText,
    gameDate,
    gameTimeUtc,
}: MatchHeaderProps) {
    const isLive = status === 2;
    const isFinished = status === 3;
    const showScore = isLive || isFinished;

    const localTime = formatLocalGameTime(gameTimeUtc, gameDate, statusText);
    const awayScore = awayTeam.score ?? 0;
    const homeScore = homeTeam.score ?? 0;

    const awayWon = isFinished && awayScore > homeScore;
    const homeWon = isFinished && homeScore > awayScore;

    return (
        <View style={styles.card}>
            <View style={styles.topMetaRow}>
                <Text style={styles.dateText}>{gameDate}</Text>
                <View
                    style={[
                        styles.statusPill,
                        isLive
                            ? styles.pillLive
                            : isFinished
                            ? styles.pillFinal
                            : styles.pillScheduled,
                    ]}
                >
                    <Text
                        style={[
                            styles.statusPillText,
                            isLive
                                ? styles.pillTextLive
                                : isFinished
                                ? styles.pillTextFinal
                                : styles.pillTextScheduled,
                        ]}
                    >{isLive ? `● LIVE • ${statusText}` : statusText || 'Scheduled'}</Text>
                </View>
            </View>
            
            <View style={styles.matchupRow}>
                <TeamBadge team={awayTeam} label="AWAY" />

                <View style={styles.centerColumn}>
                    {showScore ? (
                        <>
                            <View style={styles.scoreRow}>
                                <Text style={[styles.scoreNumber, awayWon && styles.winnerScore]}>
                                    {awayTeam.score ?? '-'}
                                </Text>
                                <Text style={styles.scoreDivider}>:</Text>
                                <Text style={[styles.scoreNumber, homeWon && styles.winnerScore]}>
                                    {homeTeam.score ?? '-'}
                                </Text>
                            </View>
                            <Text style={styles.centerSubtext}>
                                {isFinished ? 'Final Score' : 'Current Score'}
                            </Text>
                        </>
                    ) : (
                        <>
                            <Text style={styles.vsText}>VS</Text>
                            {localTime && (
                                <Text style={styles.localTime}>{localTime}</Text>
                            )}
                            <Text style={styles.centerSubtext}>
                                {localTime ? 'Your local time' : statusText}
                            </Text>
                        </>
                    )}
                </View>
                <TeamBadge team={homeTeam} label="HOME" />
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#0f172a',
    borderRadius: 16,
    padding: 16,
    marginBottom: 14,
  },
  topMetaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  dateText: {
    color: '#94a3b8',
    fontSize: 12,
    fontWeight: '600',
  },
  statusPill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  pillLive: { backgroundColor: '#7f1d1d' },
  pillFinal: { backgroundColor: '#334155' },
  pillScheduled: { backgroundColor: '#0c4a6e' },
  statusPillText: { fontSize: 11, fontWeight: '700' },
  pillTextLive: { color: '#fecaca' },
  pillTextFinal: { color: '#e2e8f0' },
  pillTextScheduled: { color: '#bae6fd' },
  matchupRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  teamSide: {
    flex: 1,
    alignItems: 'center',
  },
  logoWrapper: {
    width: 54,
    height: 54,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 6,
  },
  logo: {
    width: 52,
    height: 52,
  },
  fallbackEmoji: {
    fontSize: 30,
  },
  abbr: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '800',
  },
  teamName: {
    color: '#cbd5e1',
    fontSize: 11,
    textAlign: 'center',
    marginTop: 2,
  },
  sideLabel: {
    color: '#64748b',
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1,
    marginTop: 4,
  },
  centerColumn: {
    minWidth: 110,
    alignItems: 'center',
    paddingHorizontal: 6,
  },
  scoreRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  scoreNumber: {
    color: '#94a3b8',
    fontSize: 28,
    fontWeight: '700',
  },
  winnerScore: {
    color: '#ffffff',
    fontWeight: '900',
  },
  scoreDivider: {
    color: '#475569',
    fontSize: 24,
    fontWeight: '700',
  },
  vsText: {
    color: '#38bdf8',
    fontSize: 22,
    fontWeight: '900',
    letterSpacing: 2,
  },
  localTime: {
    color: '#ffffff',
    fontSize: 15,
    fontWeight: '700',
    marginTop: 4,
  },
  centerSubtext: {
    color: '#94a3b8',
    fontSize: 11,
    marginTop: 4,
    textAlign: 'center',
  },
});