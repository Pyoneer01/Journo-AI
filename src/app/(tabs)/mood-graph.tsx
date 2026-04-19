import { MoodGraph } from '@/components/MoodGraph';
import { Card, EmptyState, ErrorState, Screen, SectionHeader } from '@/components/ui/primitives';
import { EmotionHistoryGroup } from '@/enums/moodTypes';
import { fetchRecentMoods } from '@/services/moodService';
import { emotionAccent, spacing, typography } from '@/theme/tokens';
import React, { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, SectionList, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown, ZoomIn } from 'react-native-reanimated';

function EmotionSummary({ moods }: { moods: EmotionHistoryGroup[] }) {
  const topEmotions = useMemo(() => {
    const emotionCounts: Record<string, number> = {};

    moods.forEach((group) => {
      group.entries.forEach((entry) => {
        const key = entry.sentiment?.toLowerCase() ?? 'neutral';
        emotionCounts[key] = (emotionCounts[key] ?? 0) + 1;
      });
    });

    return Object.entries(emotionCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5);
  }, [moods]);

  if (!topEmotions.length) {
    return null;
  }

  const max = topEmotions[0][1];

  return (
    <Card delay={100}>
      <Text style={styles.sectionTitle}>Top Emotions This Month</Text>
      <Text style={styles.sectionSubtitle}>A quick overview of your most frequent emotional tones.</Text>

      <View style={styles.bubbleWrap}>
        {topEmotions.map(([emotion, count], index) => {
          const size = 68 + Math.round((count / max) * 42);
          return (
            <Animated.View
              key={emotion}
              entering={ZoomIn.delay(index * 70).duration(300)}
              style={[
                styles.emotionBubble,
                {
                  width: size,
                  height: size,
                  borderRadius: size / 2,
                  backgroundColor: emotionAccent[emotion] ?? '#d7dcdc',
                },
              ]}
            >
              <Text style={styles.emotionName}>{emotion}</Text>
              <Text style={styles.emotionCount}>{count}</Text>
            </Animated.View>
          );
        })}
      </View>
    </Card>
  );
}

export default function MoodGraphScreen() {
  const [moods, setMoods] = useState<EmotionHistoryGroup[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadMoods = async () => {
      setLoading(true);
      setError(null);
      const result = await fetchRecentMoods();
      if (result) {
        setMoods(result);
      } else {
        setError('Unable to load your mood timeline right now.');
      }
      setLoading(false);
    };

    loadMoods();
  }, []);

  return (
    <Screen>
      <SectionList
        sections={moods.map((group) => ({ title: group.day, data: group.entries }))}
        keyExtractor={(item, index) => `${item.created_at}-${index}`}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          <View style={styles.stack}>
            <SectionHeader
              label="Insights"
              title="Your emotional analytics"
              subtitle="See trends first, then dive into your individual journal history."
            />

            {loading ? (
              <Card>
                <View style={styles.loadingRow}>
                  <ActivityIndicator size="small" color="#1f7a70" />
                  <Text style={styles.loadingText}>Loading your monthly emotion trend...</Text>
                </View>
              </Card>
            ) : null}

            {!loading && error ? <ErrorState title="Timeline Unavailable" description={error} /> : null}

            {!loading && !error && moods.length === 0 ? (
              <EmptyState
                title="No history yet"
                description="Save a few journal entries and this dashboard will start showing emotional trends."
              />
            ) : null}

            {!loading && !error && moods.length > 0 ? (
              <>
                <Card>
                  <MoodGraph moods={moods} />
                </Card>
                <EmotionSummary moods={moods} />
                <Card delay={180}>
                  <Text style={styles.sectionTitle}>Detailed Journal History</Text>
                  <Text style={styles.sectionSubtitle}>Sorted by day so you can revisit entries with context.</Text>
                </Card>
              </>
            ) : null}
          </View>
        }
        renderSectionHeader={({ section }) =>
          !loading && !error && moods.length > 0 ? <Text style={styles.dateHeader}>{section.title}</Text> : null
        }
        renderItem={({ item, index }) =>
          !loading && !error && moods.length > 0 ? (
            <Animated.View entering={FadeInDown.delay(index * 25).duration(260)} style={styles.historyItem}>
              <Text style={styles.historyText}>"{item.journal_log}"</Text>
              <Text style={styles.historyMeta}>Emotion: {item.sentiment ?? 'neutral'}</Text>
              <Text style={styles.historyMeta}>Score: {item.sentiment_score ?? 'N/A'}</Text>
            </Animated.View>
          ) : null
        }
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: spacing.md,
    paddingTop: spacing.md,
    paddingBottom: spacing.xl,
  },
  stack: {
    gap: spacing.md,
  },
  loadingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.sm,
  },
  loadingText: {
    ...typography.bodySmall,
  },
  sectionTitle: {
    ...typography.h2,
    marginBottom: spacing.xxs,
  },
  sectionSubtitle: {
    ...typography.bodySmall,
  },
  bubbleWrap: {
    marginTop: spacing.sm,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    justifyContent: 'center',
  },
  emotionBubble: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xs,
  },
  emotionName: {
    fontSize: 12,
    color: '#233035',
    fontWeight: '700',
    textTransform: 'capitalize',
    textAlign: 'center',
  },
  emotionCount: {
    fontSize: 20,
    color: '#182224',
    fontWeight: '800',
  },
  dateHeader: {
    ...typography.sectionLabel,
    marginTop: spacing.lg,
    marginBottom: spacing.xs,
  },
  historyItem: {
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#e0e7e6',
    backgroundColor: '#ffffff',
    padding: spacing.md,
    marginBottom: spacing.sm,
    gap: spacing.xs,
  },
  historyText: {
    ...typography.body,
    color: '#1a2528',
  },
  historyMeta: {
    ...typography.meta,
    fontSize: 13,
  },
});
