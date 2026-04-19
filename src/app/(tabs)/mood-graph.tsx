import { EmotionHistoryGroup } from "@/enums/moodTypes";
import { fetchRecentMoods } from "@/services/moodService";
import React, { useEffect, useMemo, useState } from "react";
import {
  ScrollView,
  StyleSheet,
  Text,
  View,
  FlatList,
  SectionList
} from "react-native";


export default function MoodGraphScreen() {
  const [moods, setMoods] = useState<EmotionHistoryGroup[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadMoods = async () => {
      setLoading(true);
      const result = await fetchRecentMoods();
      if (result) {
        console.log("Fetched moods:", result);
        setMoods(result);
      }
      setLoading(false);
    };
    loadMoods();
  }, []);

  if (loading) {
    return (
      <View className="flex-1 justify-center items-center">
        <Text>Loading moods...</Text>
      </View>
    );
  }

  return (
  <SectionList
    sections={moods.map((group) => ({
      title: group.day,
      data: group.entries,
    }))}
    keyExtractor={(_, index) => index.toString()}
    contentContainerStyle={[styles.screen, styles.moodsList]}
    renderSectionHeader={({ section }) => (
      <Text style={styles.kicker}>
        {section.title}
      </Text>
    )}
    renderItem={({ item }) => (
      <View style={styles.moodEntry}>
        <Text style={styles.moodLog}>
          You logged: "{item.journal_log}"
        </Text>
        <Text style={styles.moodLog}>
          {item.sentiment ? `Emotion: ${item.sentiment}` : ""}
        </Text>
        <Text style={styles.moodLog}>
          {item.sentiment_score ? `Sentiment score: ${item.sentiment_score}` : ""}
        </Text>
      </View>
    )}
  />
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