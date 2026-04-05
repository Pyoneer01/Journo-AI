// import { EmotionRecorder } from "@/components/EmotionRecorder";
import { EmotionHistory } from "@/enums/moodTypes";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import {
  fetchCommunityPulseCount,
  fetchRecentMoods,
  recordMood,
} from "../../services/moodService";
import { analyzeSentiment } from "../../services/sentimentService";
import EmotionRecorder from "@/components/EmotionRecorder";

export default function JournalScreen() {
  const [pulseCount, setPulseCount] = useState<number | null>(null);
  const [uniqueUsers, setUniqueUsers] = useState<number | null>(null);
  const [sentimentLabel, setSentimentLabel] = useState<string | null>(null);
  const [sentimentScore, setSentimentScore] = useState<number | null>(null);
  const [sentimentSuggestion, setSentimentSuggestion] = useState<string | null>(
    null,
  );
  const [loading, setLoading] = useState(false);
  const [moods, setMoods] = useState<EmotionHistory[]>([]);

  const router = useRouter();
  const handledEntryRef = useRef<string | null>(null);

  const { initialText } = useLocalSearchParams<{ initialText?: string }>();

  const entryText = Array.isArray(initialText)
    ? (initialText[0] ?? "")
    : (initialText ?? "");

  useEffect(() => {
    const userEntry = entryText.trim();
    if (!userEntry) {
      return;
    }

    if (handledEntryRef.current === userEntry) {
      //bypass if the same entry is already handled to avoid duplicate processing on re-renders
      return;
    }

    handledEntryRef.current = userEntry;

    const run = async () => {
      const label = await updateSentimentCommunityCount(userEntry);
      if (label) {
        await fetchSentimentAndCommunityCount(label);
      }
    };

    run();
    router.replace({ pathname: "/journal" });
  }, [entryText, router]);

  const updateSentimentCommunityCount = async (text: string) => {
    setLoading(true);

    const sentiment = await analyzeSentiment(text);

    if (!sentiment) {
      console.error("Sentiment analysis failed, cannot update community count");
    }
    setSentimentLabel(sentiment?.label ?? null);
    setSentimentScore(sentiment?.score ?? null);
    setSentimentSuggestion(sentiment?.suggestion ?? null);

    const recorded = await recordMood(text, sentiment?.label ?? null, sentiment?.score ?? null); //just updates database
    if (!recorded) {
      console.error("Error recording mood");
    }
    setLoading(false);
    return sentiment?.label ?? null;
  };

  const fetchSentimentAndCommunityCount = async (label: string) => {
    setLoading(true);
    const data = await fetchCommunityPulseCount(label);
    if (data !== null) {
      setPulseCount(data.totalMoodEntries);
      setUniqueUsers(data.totalUniqueUsers);
    }

    setLoading(false);
  };

  // useEffect(() => {
  //   if (pulseCount !== null && sentimentLabel) {
  //     Alert.alert(
  //       "Mood Recorded!",
  //       `You and ${Math.max(
  //         pulseCount - 1,
  //         0
  //       )} others felt ${sentimentLabel} this month.`
  //     );
  //   }
  // }, [pulseCount, sentimentLabel]);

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

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.heroCard}>
        <Text style={styles.kicker}>Journal Saved</Text>
        <Text style={styles.title}>Your reflection is in.</Text>
        {!!sentimentLabel && (
          <Text style={styles.moodChip}>
            Mood detected: {sentimentLabel}
            {sentimentScore !== null ? ` ( score: ${sentimentScore})` : ""}
          </Text>
        )}
      </View>

      <View style={styles.pulseCard}>
        <Text style={styles.pulseTitle}>Community Pulse</Text>

        {loading && (
          <View style={styles.loadingRow}>
            <ActivityIndicator size="small" color="#2563eb" />
            <Text style={styles.loadingText}>
              Analyzing sentiment and checking similar entries...
            </Text>
          </View>
        )}

        {!loading && uniqueUsers !== null && (
          <>
            <Text style={styles.pulseCount}>{uniqueUsers}</Text>
            <Text style={styles.pulseSub}>
              other users reported a similar mood this month.
            </Text>
            
          </>
        )}

        {!loading && pulseCount !== null && (
          <>
            <Text style={styles.pulseCount}>{pulseCount}</Text>
            <Text style={styles.pulseSub}>
              instances of {sentimentLabel} were reported by other users this
              month.
            </Text>
          </>
        )}

        {!loading && sentimentSuggestion !== null && (
          <View style={styles.heroCard}>
            <Text style={styles.kicker}>Suggestion</Text>
            <Text style={styles.suggestionCard}> 
               {sentimentSuggestion}
              </Text>
          </View>
        )}  

        {!loading && pulseCount === null && (
          <Text style={styles.emptyState}>
            No community data yet for this mood. You might be the first this
            month.
          </Text>
        )}

        {!loading && (
          <View style={styles.moodsList}>
            <Text style={styles.pulseTitle}>
              Your emotions from the past 1 week
            </Text>
            {moods.map((mood, index) => (
              <View key={index} style={styles.moodEntry}>
                <Text style={styles.kicker}>
                  {new Date(mood.created_at).toLocaleDateString()}
                </Text>
                <Text style={styles.moodLog}>
                  You logged: {mood.journal_log}
                </Text>
                <Text style={styles.moodLog}>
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
    fontSize: 18,
  },
  suggestionCard: {
    color: "#dbeafe",
    fontSize: 20,
    borderRadius: 18,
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
    marginBottom: 16,
    fontSize: 15,
    lineHeight: 22,
    color: "#475569",
  },
  emptyState: {
    fontSize: 15,
    lineHeight: 22,
    color: "#64748b",
  },
  moodsList: {
    marginTop: 16,
    gap: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: "#e2e8f0",
  },
  moodDate: {
    fontSize: 16,
    marginBottom: 4,
    fontWeight: "600",
  },
  moodEntry: {
    backgroundColor: "#0f172a",
    padding: 12,
    borderRadius: 12,
  },
  moodLog: {
    color: "#ffffff",
    fontSize: 12,
  },
});
