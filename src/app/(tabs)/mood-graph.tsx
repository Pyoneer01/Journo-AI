import { EmotionHistoryGroup } from "@/enums/moodTypes";
import { MoodGraph } from "@/components/MoodGraph";
import { fetchRecentMoods } from "@/services/moodService";
import React, { useEffect, useMemo, useState } from "react";
import { SectionList, StyleSheet, Text, View } from "react-native";

function Summary({ moods }: { moods: EmotionHistoryGroup[] }) {
  const emotionColors = {
    annoyance: "#FCA5A5",
    approval: "#86EFAC",
    joy: "#FCD34D",
    sadness: "#60A5FA",
    anger: "#F87171",
    fear: "#A78BFA",
    surprise: "#34D399",
    disgust: "#10B981",
    neutral: "#D1D5DB",
    admiration: "#F472B6",
    amusement: "#FBBF24",
    caring: "#EC4899",
    confusion: "#94A3B8",
    curiosity: "#06B6D4",
    desire: "#F97316",
    disappointment: "#7C3AED",
    disapproval: "#EF4444",
    embarrassment: "#F4A460",
    excitement: "#FFD700",
    gratitude: "#10B981",
    grief: "#6366F1",
    love: "#EC4899",
    nervousness: "#8B7355",
    optimism: "#84CC16",
    pride: "#8B5A8F",
    realization: "#06B6D4",
    relief: "#6EE7B7",
    remorse: "#A855F7",
  };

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

  return (
    <View style={styles.summaryContainer}>
      <Text style={styles.summaryTitle}>
        Top 5 Emotions you've recorder last month
      </Text>

      <View style={styles.emotionGrid}>
        {topEmotions.map(([emotion, count], index) => {
          const maxCount = topEmotions[0]?.[1] || 1;
          const minSize = 60;
          const maxSize = 110;
          const size = minSize + (count / maxCount) * (maxSize - minSize);

          return (
            <View
              key={index}
              style={[
                styles.emotionCard,
                {
                  width: size,
                  height: size,
                  borderRadius: size / 2,
                  backgroundColor: emotionColors[emotion] || "#D1D5DB",
                },
              ]}
            >
              <Text style={styles.emotionName}>{emotion}</Text>
              <Text style={styles.emotionCount}>{count}</Text>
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
        <Text style={styles.kicker}>{section.title}</Text>
      )}
      ListHeaderComponent={
        <>
          <MoodGraph moods={moods} />
          <Summary moods={moods} />
        </>
      }
      renderItem={({ item }) => (
        <View style={styles.moodEntry}>
          <Text style={styles.moodLog}>You logged: "{item.journal_log}"</Text>
          <Text style={styles.moodLog}>
            {item.sentiment ? `Emotion: ${item.sentiment}` : ""}
          </Text>
          <Text style={styles.moodLog}>
            {item.sentiment_score
              ? `Sentiment score: ${item.sentiment_score}`
              : ""}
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
  summaryContainer: {
    marginBottom: 24,
    backgroundColor: "#ffffff",
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: "#e2e8f0",
    shadowColor: "#0f172a",
    shadowOpacity: 0.08,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  },
  summaryTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#0f172a",
    marginBottom: 12,
  },
  emotionGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
    justifyContent: "center",
    alignItems: "center",
  },
  emotionCard: {
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#0f172a",
    shadowOpacity: 0.12,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 3,
  },
  emotionName: {
    fontSize: 13,
    fontWeight: "600",
    color: "#0f172a",
    marginBottom: 4,
    textTransform: "capitalize",
  },
  emotionCount: {
    fontSize: 20,
    fontWeight: "800",
    color: "#0f172a",
  },
});
