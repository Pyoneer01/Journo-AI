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

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
      >
    <View>
    {!loading && (
          <View style={styles.moodsList}>
            <Text style={styles.pulseTitle}>
              Your emotions from the past 1 month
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
  kicker: {
    fontSize: 14,
    fontWeight: "700",
    color: "#93c5fd",
    textTransform: "uppercase",
    letterSpacing: 0.8,
    marginBottom: 6,
  },

  pulseTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: "#334155",
    marginBottom: 12,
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