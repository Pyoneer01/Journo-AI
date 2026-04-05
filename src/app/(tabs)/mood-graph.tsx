import { EmotionHistory } from "@/enums/moodTypes";
import { fetchRecentMoods } from "@/services/moodService";
import React, { useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";

const MAX_POINTS = 10;

const clamp = (value: number, min = 0, max = 1) =>
  Math.min(Math.max(value, min), max);

const getSentimentColor = (label: string) => {
  const normalized = label.toLowerCase();
  if (normalized.includes("joy") || normalized.includes("happy")) {
    return "#22c55e";
  }
  if (normalized.includes("love")) {
    return "#ec4899";
  }
  if (normalized.includes("surprise")) {
    return "#eab308";
  }
  if (normalized.includes("sad") || normalized.includes("sadness")) {
    return "#3b82f6";
  }
  if (normalized.includes("fear")) {
    return "#a855f7";
  }
  if (normalized.includes("angry")) {
    return "#f97316";
  }
  if (normalized.includes("positive")) {
    return "#16a34a";
  }
  if (normalized.includes("negative")) {
    return "#dc2626";
  }
  return "#2563eb";
};

export default function MoodGraphScreen() {
  const [moods, setMoods] = useState<EmotionHistory[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadMoods = async () => {
      setLoading(true);
      const result = await fetchRecentMoods();
      if (result) {
        setMoods(result);
      }
      setLoading(false);
    };
    loadMoods();
  }, []);

  const chartData = useMemo(() => {
    const sorted = [...moods].sort(
      (a, b) =>
        new Date(b.created_at).getTime() - new Date(a.created_at).getTime(),
    );
    return sorted.filter((mood) => Boolean(mood.sentiment)).slice(-MAX_POINTS);
  }, [moods]);

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.heroCard}>
        <Text style={styles.kicker}>Mood Graph</Text>
        <Text style={styles.title}>Your recent mood trend</Text>
        <Text style={styles.subtitle}>
          Scores are based on your recent journal entries.
        </Text>
      </View>

      <View style={styles.chartCard}>
        {loading && (
          <View style={styles.loadingRow}>
            <ActivityIndicator size="small" color="#2563eb" />
            <Text style={styles.loadingText}>Loading mood history...</Text>
          </View>
        )}

        {!loading && chartData.length === 0 && (
          <Text style={styles.emptyState}>
            No mood history yet. Write a journal entry to see your trend here.
          </Text>
        )}

        {!loading && chartData.length > 0 && (
          <View style={styles.chart}>
            {chartData.map((mood, index) => {
              const score = clamp(mood.sentiment_score ?? 0.5);
              const moodLabel = mood.sentiment ?? "Unknown";
              const flexValue = Math.max(score, 0.06);
              const color = getSentimentColor(moodLabel);
              const dateLabel = new Date(mood.created_at).toLocaleDateString();

              return (
                <View key={`${mood.created_at}-${index}`} style={styles.barRow}>
                  <Text style={styles.barLabel}>{dateLabel}</Text>
                  <View style={styles.barTrack}>
                    <View
                      style={[
                        styles.barFill,
                        { flex: flexValue, backgroundColor: color },
                      ]}
                    />
                  </View>
                  {/* <Text style={styles.scoreLabel}>
                    {Math.round(score * 100)}%
                  </Text> */}
                  <Text style={styles.scoreLabel}>{moodLabel}</Text>
                </View>
              );
            })}
          </View>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: "#f3f6fb",
    padding: 20,
  },
  content: {
    paddingBottom: 24,
    gap: 16,
  },
  heroCard: {
    backgroundColor: "#0f172a",
    borderRadius: 18,
    padding: 18,
    shadowColor: "#0f172a",
    shadowOpacity: 0.18,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 8 },
    elevation: 4,
  },
  kicker: {
    fontSize: 14,
    fontWeight: "700",
    color: "#93c5fd",
    textTransform: "uppercase",
    letterSpacing: 0.8,
    marginBottom: 6,
  },
  title: {
    fontSize: 24,
    fontWeight: "800",
    color: "#ffffff",
    lineHeight: 30,
  },
  subtitle: {
    marginTop: 8,
    color: "#cbd5f5",
    fontSize: 14,
    lineHeight: 20,
  },
  chartCard: {
    backgroundColor: "#ffffff",
    borderRadius: 18,
    padding: 18,
    borderWidth: 1,
    borderColor: "#e2e8f0",
  },
  chart: {
    gap: 14,
  },
  loadingRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  loadingText: {
    fontSize: 14,
    color: "#475569",
  },
  barRow: {
    gap: 8,
  },
  barLabel: {
    fontSize: 12,
    color: "#475569",
    fontWeight: "600",
  },
  barTrack: {
    height: 10,
    backgroundColor: "#e2e8f0",
    borderRadius: 999,
    overflow: "hidden",
    flexDirection: "row",
  },
  barFill: {
    height: "100%",
    borderRadius: 999,
  },
  scoreLabel: {
    fontSize: 12,
    fontWeight: "700",
    color: "#1f2937",
  },
  emptyState: {
    fontSize: 14,
    lineHeight: 20,
    color: "#64748b",
  },
});
