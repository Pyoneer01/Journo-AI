import EmotionRecorder from '@/components/EmotionRecorder';
import { Card, EmptyState, ErrorState, Screen, SectionHeader } from '@/components/ui/primitives';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { fetchCommunityPulseCount, recordMood } from '@/services/moodService';
import { analyzeSentiment } from '@/services/sentimentService';
import { palette, radius, spacing, typography } from '@/theme/tokens';

export default function JournalScreen() {
  const [uniqueUsers, setUniqueUsers] = useState<number | null>(null);
  const [sentimentLabel, setSentimentLabel] = useState<string | null>(null);
  const [sentimentScore, setSentimentScore] = useState<number | null>(null);
  const [sentimentSuggestion, setSentimentSuggestion] = useState<string | null>(null);
  const [moodType, setMoodType] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const router = useRouter();
  const handledEntryRef = useRef<string | null>(null);
  const { initialText } = useLocalSearchParams<{ initialText?: string }>();

  const entryText = Array.isArray(initialText) ? (initialText[0] ?? '') : (initialText ?? '');

  useEffect(() => {
    const userEntry = entryText.trim();
    if (!userEntry) {
      return;
    }

    if (handledEntryRef.current === userEntry) {
      return;
    }

    handledEntryRef.current = userEntry;

    const run = async () => {
      const label = await processEntry(userEntry);
      if (label) {
        await fetchSentimentAndCommunityCount(label);
      }
    };

    run();
    router.replace({ pathname: '/journal' });
  }, [entryText, router]);

  const processEntry = async (text: string) => {
    setLoading(true);
    setError(null);

    const sentiment = await analyzeSentiment(text);

    if (!sentiment) {
      setError('We could not process this entry right now. Please try again in a moment.');
      setLoading(false);
      return null;
    }

    setSentimentLabel(sentiment.label ?? null);
    setMoodType(sentiment.label_type ?? null);
    setSentimentScore(sentiment.score ?? null);
    setSentimentSuggestion(sentiment.suggestion ?? null);

    const recorded = await recordMood(text, sentiment.label ?? null, sentiment.score ?? null);
    if (!recorded) {
      setError('Your insight loaded, but saving to history failed. Please retry.');
    }

    setLoading(false);
    return sentiment.label ?? null;
  };

  const fetchSentimentAndCommunityCount = async (label: string) => {
    setLoading(true);
    const data = await fetchCommunityPulseCount(label);
    if (data !== null) {
      setUniqueUsers(data.totalUniqueUsers);
    }
    setLoading(false);
  };

  return (
    <Screen>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Animated.View entering={FadeInDown.duration(460)}>
          <Card style={styles.heroCard}>
            <SectionHeader
              label="Insight Ready"
              title="Your reflection has been analyzed"
              subtitle="Here is your emotional snapshot and what the community trend looks like."
            />
            {!loading && sentimentLabel ? (
              <View style={styles.moodChip}>
                <Text style={styles.moodChipText}>
                  Mood: {sentimentLabel}
                  {sentimentScore !== null ? ` (${sentimentScore.toFixed(2)})` : ''}
                </Text>
              </View>
            ) : null}
          </Card>
        </Animated.View>

        <Card delay={80}>
          <Text style={styles.cardTitle}>Community Pulse</Text>
          {loading ? (
            <View style={styles.loadingRow}>
              <ActivityIndicator size="small" color={palette.primary} />
              <Text style={styles.loadingText}>Analyzing and matching similar emotional entries...</Text>
            </View>
          ) : null}

          {!loading && error ? <ErrorState title="Analysis Error" description={error} /> : null}

          {!loading && !error && sentimentLabel === null ? (
            <EmptyState
              title="No entry analyzed yet"
              description="Write from Home and save your note to unlock community and emotion insights."
            />
          ) : null}

          {!loading && !error && sentimentLabel !== null ? (
            <View style={styles.stack}>
              {moodType && moodType !== 'neutral' ? (
                <Text style={styles.userMessage}>
                  {moodType === 'positive'
                    ? 'You are carrying positive momentum today. Keep nurturing it.'
                    : uniqueUsers && uniqueUsers > 0
                    ? 'You are not alone in this feeling. Others reported similar emotions this month.'
                    : 'You are seen. Start with one small grounding action today.'}
                </Text>
              ) : null}

              {uniqueUsers !== null && uniqueUsers > 0 ? (
                <View style={styles.metricPanel}>
                  <Text style={styles.metricValue}>{uniqueUsers}</Text>
                  <Text style={styles.metricMeta}>
                    {uniqueUsers === 1
                      ? `other anonymous user reported ${sentimentLabel} this month.`
                      : `other anonymous users reported ${sentimentLabel} this month.`}
                  </Text>
                </View>
              ) : (
                <Text style={styles.emptyText}>No community data yet for this mood this month.</Text>
              )}

              {sentimentSuggestion ? (
                <View style={styles.suggestionCard}>
                  <Text style={styles.suggestionLabel}>Suggested Next Step</Text>
                  <Text style={styles.suggestionText}>{sentimentSuggestion}</Text>
                </View>
              ) : null}
            </View>
          ) : null}
        </Card>

        <Card delay={160}>
          <Text style={styles.cardTitle}>Voice Emotion Check</Text>
          <Text style={styles.cardSubtitle}>Add a short voice note for an extra emotional signal.</Text>
          <EmotionRecorder />
        </Card>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    padding: spacing.md,
    paddingBottom: spacing.xl,
    gap: spacing.md,
  },
  heroCard: {
    backgroundColor: '#f0f5f4',
  },
  moodChip: {
    alignSelf: 'flex-start',
    marginTop: spacing.xs,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: '#cfe3de',
    backgroundColor: '#e5f2ef',
  },
  moodChipText: {
    ...typography.bodySmall,
    color: '#2a5f58',
    fontWeight: '700',
  },
  cardTitle: {
    ...typography.h2,
    marginBottom: spacing.xs,
  },
  cardSubtitle: {
    ...typography.bodySmall,
    marginBottom: spacing.sm,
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
  stack: {
    gap: spacing.sm,
  },
  userMessage: {
    ...typography.body,
    color: palette.text,
    fontWeight: '600',
  },
  metricPanel: {
    borderRadius: radius.lg,
    backgroundColor: '#f2f7ff',
    borderWidth: 1,
    borderColor: '#d8e3f2',
    padding: spacing.md,
    gap: spacing.xs,
  },
  metricValue: {
    ...typography.hero,
    color: palette.info,
    fontSize: 38,
    lineHeight: 42,
  },
  metricMeta: {
    ...typography.bodySmall,
  },
  emptyText: {
    ...typography.bodySmall,
    color: palette.textSoft,
  },
  suggestionCard: {
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: '#e6dfd1',
    backgroundColor: '#fcf8f1',
    padding: spacing.md,
    gap: spacing.xs,
  },
  suggestionLabel: {
    ...typography.sectionLabel,
    color: '#b48a50',
  },
  suggestionText: {
    ...typography.body,
    color: '#5b4b30',
  },
});
