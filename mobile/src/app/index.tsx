import React, {useCallback, useEffect, useState} from 'react';
import {
  ActivityIndicator,
  Pressable,
  SectionList,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { useRouter } from 'expo-router';

import { API_BASE_URL } from '../config/api';
import {Game, GameCard} from '../components/GameCard';

interface WeekGamesResponse {
  week_start: string;
  week_end: string;
  games: Game[];
}
interface DaySection {
  title: string;
  dateKey: string;
  data: Game[];
}

function formatDayHeader(dateStr: string): string {
  const parsed = new Date(`${dateStr}T12:00:00`);
  const formatted = new Intl.DateTimeFormat('en-GB',{
    weekday: 'long',
    day: 'numeric',
    month: 'short',
  }).format(parsed);
  return formatted.charAt(0).toUpperCase() + formatted.slice(1);
}
function groupGamesByDate(games: Game[]): DaySection[] {
  const grouped: Record<string, Game[]> = {};

  for (const game of games) {
    if (!grouped[game.game_date]) {
      grouped[game.game_date] = [];
    }
    grouped[game.game_date].push(game);
  }
  return Object.entries(grouped)
    .sort(([dateA], [dateB]) => dateA.localeCompare(dateB))
    .map(([dateKey, dayGames]) => ({
      dateKey,
      title: formatDayHeader(dateKey),
      data: dayGames,
    }));
}
export default function WeeklyScheduleScreen() {
  const [sections, setSections] = useState<DaySection[]>([]);
  const [weekRange, setWeekRange] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(true);
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const fetchWeekGames = useCallback(async (isPullRefresh = false) => {
    try {
      if (isPullRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }
      setError(null);

      const response = await fetch(`${API_BASE_URL}/api/games/week/`);
      if (!response.ok) {
        throw new Error(`Server responsed with an HTTP error: ${response.status}`);
      }

      const json: WeekGamesResponse = await response.json();
      setWeekRange(`${json.week_start} - ${json.week_end}`);
      setSections(groupGamesByDate(json.games));
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Nieznany błąd połączenia';
      setError(msg);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(()=> {
    fetchWeekGames();
  }, [fetchWeekGames]);

  const router = useRouter();
  const handleSelectGame = (game: Game) => {
    router.push({
      pathname: '/game/[id]',
      params: { id: String(game.id)}
    });
  };

  if (loading) {
    return (
      <View style={styles.centerBox}>
        <ActivityIndicator size="large" color="#0f172a" />
        <Text style={styles.infoText}>Downloading weekly schedule...</Text>
      </View>
    );
  }
  if (error) {
    return (
      <View style={styles.centerBox}>
        <Text style={styles.errorTitle}>Failed to load games</Text>
        <Text style={styles.errorText}>{error}</Text>
        <Pressable style={styles.retryButton} onPress={() => fetchWeekGames()}>
          <Text style={styles.retryButtonText}>Try again</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={styles.screen}>
      <SectionList
        sections={sections}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={styles.listContent}
        refreshing={refreshing}
        onRefresh={()=> fetchWeekGames(true)}
        ListHeaderComponent={
          weekRange ? (
            <View style={styles.weekBanner}>
              <Text style={styles.weekBannerLabel}>Current Week</Text>
              <Text style={styles.weekBannerDates}>{weekRange}</Text>
            </View>
          ) : undefined
        }
        renderSectionHeader={({ section }) => (
          <Text style={styles.sectionHeader}>{section.title}</Text>
        )}
        renderItem={({ item }) => (
          <GameCard game={item} onPress={handleSelectGame} />
        )}
        ListEmptyComponent={
          <Text style={styles.infoText}>No scheduled games this week</Text>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#f1f5f9',
  },
  listContent: {
    padding: 16,
    width: '100%',
    maxWidth: 680,
    alignSelf: 'center',
  },
  weekBanner: {
    backgroundColor: '#0f172a',
    borderRadius: 12,
    padding: 14,
    marginBottom: 8,
  },
  weekBannerLabel: {
    color: '#94a3b8',
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1,
  },
  weekBannerDates: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '700',
    marginTop: 2,
  },
  sectionHeader: {
    fontSize: 15,
    fontWeight: '800',
    color: '#334155',
    marginTop: 14,
    marginBottom: 8,
  },
  centerBox: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  infoText: {
    marginTop: 12,
    color: '#475569',
    fontSize: 15,
    textAlign: 'center',
  },
  errorTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: '#dc2626',
    marginBottom: 6,
  },
  errorText: {
    color: '#64748b',
    textAlign: 'center',
    marginBottom: 16,
  },
  retryButton: {
    backgroundColor: '#0f172a',
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 8,
  },
  retryButtonText: {
    color: '#ffffff',
    fontWeight: '700',
  },
});