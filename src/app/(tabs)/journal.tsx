import { EmotionRecorder } from "@/components/emotionRecorder";
import { Colors, FontSizes, Radius, Shadows, Spacing } from "@/constants/theme";
import { EmotionHistory } from "@/enums/moodTypes";
import { useLocalSearchParams } from "expo-router";
import React, { useEffect, useState } from "react";
import {
    ActivityIndicator,
    Alert,
    ScrollView,
    StyleSheet,
    Text,
    View,
    useColorScheme,
} from "react-native";
import {
    fetchCommunityPulseCount,
    fetchRecentMoods,
    recordMood,
} from "../../services/moodService";
import { analyzeSentiment } from "../../services/sentimentService";

export default function JournalScreen() {
  const colorScheme = useColorScheme();
  const colors = colorScheme === "dark" ? Colors.dark : Colors.light;
  const [pulseCount, setPulseCount] = useState<number | null>(null);
  const [sentimentLabel, setSentimentLabel] = useState<string | null>(null);
  const [sentimentScore, setSentimentScore] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [moods, setMoods] = useState<EmotionHistory[]>([]);

  const { initialText } = useLocalSearchParams<{ initialText?: string }>();

  const entryText = Array.isArray(initialText)
    ? (initialText[0] ?? "")
    : (initialText ?? "");

  useEffect(() => {
    if (!entryText.trim()) {
      return;
    }

    fetchSentimentAndCommunityCount(entryText);
  }, [entryText]);

  const fetchSentimentAndCommunityCount = async (text: string) => {
    setLoading(true);

    const sentiment = await analyzeSentiment(text);

    if (!sentiment) {
      setLoading(false);
      return;
    }

    setSentimentLabel(sentiment.label);
    setSentimentScore(sentiment.score);

    const recorded = await recordMood(text, sentiment.label);
    if (!recorded) {
      setLoading(false);
      return;
    }

    const count = await fetchCommunityPulseCount(sentiment.label);
    if (count !== null) {
      setPulseCount(count);
    }

    setLoading(false);
  };

  useEffect(() => {
    if (pulseCount !== null && sentimentLabel) {
      Alert.alert(
        "Mood Recorded!",
        `You and ${Math.max(
          pulseCount - 1,
          0,
        )} others felt ${sentimentLabel} this month.`,
      );
    }
  }, [pulseCount, sentimentLabel]);

  useEffect(() => {
    const loadMoods = async () => {
      setLoading(true);
      const result = await fetchRecentMoods();
      if (result) {
        setMoods(result);
      }
    };
    loadMoods();
    setLoading(false);
  }, []);

  return (
    <ScrollView
      style={[styles.screen, { backgroundColor: colors.background }]}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <View style={[styles.heroCard, { backgroundColor: colors.primaryDark }]}>
        <Text style={[styles.kicker, { color: colors.primaryLight }]}>
          Journal Saved
        </Text>
        <Text style={[styles.title, { color: colors.text }]}>
          Your reflection is in.
        </Text>
        {!!sentimentLabel && (
          <Text
            style={[styles.moodChip, { borderColor: `${colors.primary}40` }]}
          >
            Mood detected: {sentimentLabel}
            {sentimentScore !== null ? ` (${sentimentScore})` : ""}
          </Text>
        )}
      </View>

      <View
        style={[
          styles.pulseCard,
          { backgroundColor: colors.background, borderColor: colors.border },
        ]}
      >
        <Text style={[styles.pulseTitle, { color: colors.text }]}>
          Community Pulse
        </Text>

        {loading && (
          <View style={styles.loadingRow}>
            <ActivityIndicator size="small" color={colors.primary} />
            <Text style={[styles.loadingText, { color: colors.muted }]}>
              Analyzing sentiment and checking similar entries...
            </Text>
          </View>
        )}

        {!loading && pulseCount !== null && (
          <>
            <Text style={[styles.pulseCount, { color: colors.primary }]}>
              {pulseCount}
            </Text>
            <Text style={[styles.pulseSub, { color: colors.muted }]}>
              people reported a similar mood this month.
            </Text>
          </>
        )}

        {!loading && pulseCount === null && (
          <Text style={[styles.emptyState, { color: colors.muted }]}>
            No community data yet for this mood. You might be the first this
            month.
          </Text>
        )}

        {!loading && (
          <View style={styles.moodsList}>
            <Text style={[styles.pulseTitle, { color: colors.text }]}>
              Your emotions from the past 1 week
            </Text>
            {moods.map((mood, index) => (
              <View
                key={index}
                style={[
                  styles.moodEntry,
                  { backgroundColor: colors.backgroundAlt },
                ]}
              >
                <Text style={[styles.kicker, { color: colors.primary }]}>
                  {new Date(mood.created_at).toLocaleDateString()}
                </Text>
                <Text style={[styles.moodLog, { color: colors.text }]}>
                  You logged: {mood.journal_log}
                </Text>
                <Text style={[styles.moodLog, { color: colors.text }]}>
                  Emotion detected: {mood.sentiment}
                </Text>
              </View>
            ))}
          </View>
        )}
      </View>
      <EmotionRecorder />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    padding: Spacing.md,
  },
  content: {
    paddingBottom: Spacing.lg,
    gap: Spacing.md,
  },
  heroCard: {
    borderRadius: Radius.lg,
    padding: Spacing.md,
    ...Shadows.md,
  },
  kicker: {
    fontSize: FontSizes.xs,
    fontWeight: "700",
    textTransform: "uppercase",
    letterSpacing: 0.8,
    marginBottom: Spacing.xs,
  },
  title: {
    fontSize: FontSizes.xl,
    fontWeight: "800",
    lineHeight: FontSizes.xl * 1.25,
  },
  moodChip: {
    alignSelf: "flex-start",
    marginTop: Spacing.md,
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    borderRadius: Radius.full,
    borderWidth: 1,
    fontWeight: "700",
    fontSize: FontSizes.md,
  },
  pulseCard: {
    borderRadius: Radius.lg,
    padding: Spacing.md,
    borderWidth: 1,
    minHeight: 180,
    justifyContent: "center",
    ...Shadows.sm,
  },
  pulseTitle: {
    fontSize: FontSizes.sm,
    fontWeight: "700",
    marginBottom: Spacing.sm,
  },
  loadingRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
  },
  loadingText: {
    fontSize: FontSizes.sm,
  },
  pulseCount: {
    fontSize: FontSizes.xxxl,
    fontWeight: "800",
    lineHeight: FontSizes.xxxl * 1.1,
  },
  pulseSub: {
    marginTop: Spacing.xs,
    fontSize: FontSizes.md,
    lineHeight: FontSizes.md * 1.5,
  },
  emptyState: {
    fontSize: FontSizes.md,
    lineHeight: FontSizes.md * 1.5,
  },
  moodsList: {
    marginTop: Spacing.md,
    gap: Spacing.sm,
    paddingTop: Spacing.md,
    borderTopWidth: 1,
  },
  moodDate: {
    fontSize: FontSizes.md,
    marginBottom: Spacing.xs,
    fontWeight: "600",
  },
  moodEntry: {
    padding: Spacing.sm,
    borderRadius: Radius.md,
  },
  moodLog: {
    fontSize: FontSizes.xs,
  },
});
