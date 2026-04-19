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

function Summary({ moods }: { moods: EmotionHistoryGroup[] }) {
  const topEmotions = useMemo(() => {
    const emotionCounts: Record<string, number> = {};

    moods.forEach((group) => {
      group.entries.forEach((entry) => {
        const emotion = entry.sentiment;
        emotionCounts[emotion] = (emotionCounts[emotion] || 0) + 1;
      });
    });

    return Object.entries(emotionCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5);
  }, [moods]);

  const maxCount = topEmotions[0]?.[1] || 1;

  return (
    <View style={{ marginBottom: 20 }}>
      <Text style={{ fontSize: 18, fontWeight: "bold" }}>
        Top 5 Emotions
      </Text>

      <View style={{ flexDirection: "row", flexWrap: "wrap" }}>
        {topEmotions.map(([emotion, count], index) => {
          const size = 40 + (count / maxCount) * 50;

          return (
            <View
              key={index}
              style={{
                width: size,
                height: size,
                borderRadius: size / 2,
                justifyContent: "center",
                alignItems: "center",
                margin: 8,
                backgroundColor: "#E5E7EB",
              }}
            >
              <Text>{emotion}</Text>
              <Text>{count}</Text>
            </View>
          );
        })}
      </View>
    </View>
  );
}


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
    ListHeaderComponent={<Summary moods={moods} />}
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