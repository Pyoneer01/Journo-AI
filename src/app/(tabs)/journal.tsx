import { useLocalSearchParams } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  StyleSheet,
  Text,
  View,
} from "react-native";
import {
  fetchCommunityPulseCount,
  recordMood,
} from "../../services/moodService";

export default function JournalScreen() {
  const [pulseCount, setPulseCount] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);

  const { initialText } = useLocalSearchParams<{ initialText?: string }>();

  const mood = Array.isArray(initialText)
    ? initialText[0]
    : initialText;

  useEffect(() => {
    if (mood) {
      fetchCommunityCount(mood);
    }
  }, [mood]);

  const fetchCommunityCount = async (moodLabel: string) => {
    if (moodLabel) {
      setLoading(true);
      const recorded = await recordMood(moodLabel);
      if (!recorded) {
        setLoading(false);
        return;
      }

      const count = await fetchCommunityPulseCount(moodLabel);
      if (count !== null) {
        setPulseCount(count);
      }
      setLoading(false);
    }
  };

  useEffect(() => {
    if (pulseCount !== null && mood) {
      Alert.alert(
        "Mood Recorded!",
        `You and ${Math.max(pulseCount - 1, 0)} others felt ${mood} this month.`
      );
    }
  }, [pulseCount, mood]);

  return (
    <View style={styles.screen}>
      <View style={styles.heroCard}>
        <Text style={styles.kicker}>Journal Saved</Text>
        <Text style={styles.title}>Your reflection is in.</Text>
        {!!mood && <Text style={styles.moodChip}>Mood: {mood}</Text>}
      </View>

      <View style={styles.pulseCard}>
        <Text style={styles.pulseTitle}>Community Pulse</Text>

        {loading && (
          <View style={styles.loadingRow}>
            <ActivityIndicator size="small" color="#2563eb" />
            <Text style={styles.loadingText}>Checking similar entries...</Text>
          </View>
        )}

        {!loading && pulseCount !== null && (
          <>
            <Text style={styles.pulseCount}>{pulseCount}</Text>
            <Text style={styles.pulseSub}>
              people reported a similar feeling this month.
            </Text>
          </>
        )}

        {!loading && pulseCount === null && (
          <Text style={styles.emptyState}>
            No community data yet for this mood. You might be the first this
            month.
          </Text>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: "#f3f6fb",
    padding: 20,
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
    fontSize: 12,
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
  moodChip: {
    alignSelf: "flex-start",
    marginTop: 14,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: "rgba(147, 197, 253, 0.18)",
    borderWidth: 1,
    borderColor: "rgba(147, 197, 253, 0.4)",
    color: "#dbeafe",
    fontWeight: "700",
    fontSize: 13,
  },
  pulseCard: {
    backgroundColor: "#ffffff",
    borderRadius: 18,
    padding: 18,
    borderWidth: 1,
    borderColor: "#e2e8f0",
    minHeight: 180,
    justifyContent: "center",
  },
  pulseTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: "#334155",
    marginBottom: 12,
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
  pulseCount: {
    fontSize: 44,
    fontWeight: "800",
    color: "#2563eb",
    lineHeight: 48,
  },
  pulseSub: {
    marginTop: 6,
    fontSize: 15,
    lineHeight: 22,
    color: "#475569",
  },
  emptyState: {
    fontSize: 15,
    lineHeight: 22,
    color: "#64748b",
  },
});
