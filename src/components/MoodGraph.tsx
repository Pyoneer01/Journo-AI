import { EmotionHistory, EmotionHistoryGroup } from "@/enums/moodTypes";
import React, { useMemo } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import Svg, { Line } from "react-native-svg";

interface MoodGraphProps {
  moods: EmotionHistoryGroup[];
}

type EmotionBucket =
  | "veryPositive"
  | "positive"
  | "neutral"
  | "negative"
  | "veryNegative";

interface BucketConfig {
  label: string;
  emoji: string;
  color: string;
  emotions: string[];
}

const EMOTION_BUCKETS: Record<EmotionBucket, BucketConfig> = {
  veryPositive: {
    label: "Very Positive",
    emoji: "😄",
    color: "#10B981",
    emotions: [
      "joy",
      "admiration",
      "amusement",
      "caring",
      "excitement",
      "gratitude",
      "love",
      "optimism",
      "pride",
      "relief",
      "approval",
    ],
  },
  positive: {
    label: "Positive",
    emoji: "🙂",
    color: "#3B82F6",
    emotions: ["curiosity", "desire", "realization", "surprise"],
  },
  neutral: {
    label: "Neutral",
    emoji: "😐",
    color: "#9CA3AF",
    emotions: ["neutral", "confusion"],
  },
  negative: {
    label: "Negative",
    emoji: "🙁",
    color: "#F97316",
    emotions: [
      "sadness",
      "disappointment",
      "disapproval",
      "embarrassment",
      "nervousness",
      "annoyance",
    ],
  },
  veryNegative: {
    label: "Very Negative",
    emoji: "😢",
    color: "#EF4444",
    emotions: ["anger", "fear", "disgust", "grief", "remorse"],
  },
};

const getEmotionBucket = (emotion: string): EmotionBucket => {
  const lowerEmotion = emotion.toLowerCase();
  for (const [bucket, config] of Object.entries(EMOTION_BUCKETS)) {
    if (config.emotions.includes(lowerEmotion)) {
      return bucket as EmotionBucket;
    }
  }
  return "neutral";
};

const extractDayFromDate = (dateString: string): number => {
  try {
    const date = new Date(dateString);
    return date.getDate();
  } catch {
    return 1;
  }
};

interface PlottedPoint {
  day: number;
  bucket: EmotionBucket;
  emotion: string;
  entry: EmotionHistory;
  x: number;
  y: number;
}

export const MoodGraph: React.FC<MoodGraphProps> = ({ moods }) => {
  const GRAPH_WIDTH = 340;
  const GRAPH_HEIGHT = 280;
  const PADDING = { top: 20, right: 20, bottom: 40, left: 50 };
  const PLOT_WIDTH = GRAPH_WIDTH - PADDING.left - PADDING.right;
  const PLOT_HEIGHT = GRAPH_HEIGHT - PADDING.top - PADDING.bottom;

  const plottedPoints = useMemo(() => {
    const points: PlottedPoint[] = [];

    moods.forEach((group) => {
      group.entries.forEach((entry) => {
        const day = extractDayFromDate(entry.created_at);
        const bucket = getEmotionBucket(entry.sentiment);
        const bucketIndex = Object.keys(EMOTION_BUCKETS).indexOf(bucket);

        // X-axis: map day (1-30) to plot width
        const x = PADDING.left + (day / 30) * PLOT_WIDTH;

        // Y-axis: map bucket index (0-4) to plot height, inverted so 0 is at top
        const y = PADDING.top + (bucketIndex / 4) * PLOT_HEIGHT;

        points.push({
          day,
          bucket,
          emotion: entry.sentiment,
          entry,
          x,
          y,
        });
      });
    });

    return points.sort((a, b) => a.day - b.day);
  }, [moods]);

  const happinessScore = useMemo(() => {
    if (plottedPoints.length === 0) return 0;

    const bucketScores: Record<EmotionBucket, number> = {
      veryPositive: 2,
      positive: 1,
      neutral: 0,
      negative: -1,
      veryNegative: -2,
    };

    const totalScore = plottedPoints.reduce((sum, point) => {
      return sum + bucketScores[point.bucket];
    }, 0);

    return totalScore / plottedPoints.length;
  }, [plottedPoints]);

  const renderXAxis = () => {
    const ticks = [1, 5, 10, 15, 20, 25, 30];
    return (
      <View style={styles.xAxisContainer}>
        {ticks.map((tick) => {
          const xPos = PADDING.left + (tick / 30) * PLOT_WIDTH;
          return (
            <View
              key={`x-${tick}`}
              style={{
                position: "absolute",
                left: xPos - 12,
                width: 24,
                justifyContent: "center",
                alignItems: "center",
              }}
            >
              <Text style={styles.axisLabel}>{tick}</Text>
            </View>
          );
        })}
      </View>
    );
  };

  const renderYAxis = () => {
    const buckets = Object.entries(EMOTION_BUCKETS);
    return (
      <View style={styles.yAxisContainer}>
        {buckets.map(([_, config], index) => {
          const yPos = PADDING.top + (index / 4) * PLOT_HEIGHT;
          return (
            <View
              key={`y-${index}`}
              style={{
                position: "absolute",
                top: yPos - 12,
                left: 0,
                right: 0,
                height: 24,
                justifyContent: "center",
                alignItems: "flex-start",
                paddingLeft: 8,
              }}
            >
              <Text style={styles.emojiLabel}>{config.emoji}</Text>
            </View>
          );
        })}
      </View>
    );
  };

  const renderPoints = () => {
    return plottedPoints.map((point, index) => {
      const bucket = EMOTION_BUCKETS[point.bucket];
      return (
        <View
          key={`point-${index}`}
          style={{
            position: "absolute",
            left: point.x - 6,
            top: point.y - 6,
            width: 12,
            height: 12,
            borderRadius: 6,
            backgroundColor: bucket.color,
            borderWidth: 2,
            borderColor: "#ffffff",
            shadowColor: bucket.color,
            shadowOpacity: 0.3,
            shadowRadius: 4,
            shadowOffset: { width: 0, height: 2 },
            elevation: 2,
          }}
        />
      );
    });
  };

  const renderLines = () => {
  return (
    <Svg
      width={GRAPH_WIDTH}
      height={GRAPH_HEIGHT}
      style={{
        position: "absolute",
        left: 0,
        top: 0,
      }}
    >
      {plottedPoints.slice(0, -1).map((point, index) => {
        const nextPoint = plottedPoints[index + 1];
        const bucket = EMOTION_BUCKETS[point.bucket];

        return (
          <Line
            key={`line-${index}`}
            x1={point.x}
            y1={point.y}
            x2={nextPoint.x}
            y2={nextPoint.y}
            stroke={bucket.color}
            strokeWidth={2}
          />
        );
      })}
        </Svg>
    );
    };

  const renderGridLines = () => {
    const lines = [];
    const buckets = Object.keys(EMOTION_BUCKETS).length;

    // Horizontal grid lines
    for (let i = 0; i <= buckets; i++) {
      const y = PADDING.top + (i / buckets) * PLOT_HEIGHT;
      lines.push(
        <View
          key={`h-grid-${i}`}
          style={{
            position: "absolute",
            left: PADDING.left,
            top: y,
            width: PLOT_WIDTH,
            height: 1,
            backgroundColor: "#E5E7EB",
            opacity: 0.5,
          }}
        />,
      );
    }

    // Vertical grid lines
    for (let i = 0; i <= 6; i++) {
      const x = PADDING.left + (i / 6) * PLOT_WIDTH;
      lines.push(
        <View
          key={`v-grid-${i}`}
          style={{
            position: "absolute",
            left: x,
            top: PADDING.top,
            width: 1,
            height: PLOT_HEIGHT,
            backgroundColor: "#E5E7EB",
            opacity: 0.5,
          }}
        />,
      );
    }

    return lines;
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.contentContainer}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.graphCard}>
        <Text style={styles.graphTitle}>Your Emotion Timeline</Text>
        <Text style={styles.graphSubtitle}>Tracking emotions over time</Text>

        <View style={styles.graphContainer}>
          {/* Plot area with Y-axis labels */}
          <View style={styles.plotContainer}>
            {/* Y-Axis Labels */}
            {renderYAxis()}

            {/* Graph Area */}
            <View
              style={[
                styles.plotArea,
                { width: GRAPH_WIDTH, height: GRAPH_HEIGHT },
              ]}
            >
              {/* Grid Lines */}
              {renderGridLines()}

              {/* Axis Lines */}
              <View style={styles.axisLine} />
              <View style={styles.axisLine2} />

              {/* Plot Points and Lines */}
              {renderLines()}
              {renderPoints()}
              
            </View>
          </View>

          {/* X-Axis Labels below plot */}
          {renderXAxis()}
        </View>

        {/* Legend */}
        <View style={styles.legend}>
          {Object.entries(EMOTION_BUCKETS).map(([_, config]) => (
            <View key={config.label} style={styles.legendItem}>
              <View
                style={[styles.legendColor, { backgroundColor: config.color }]}
              />
              <Text style={styles.legendLabel}>
                {config.emoji} {config.label}
              </Text>
            </View>
          ))}
        </View>

        {/* Stats */}
        <View style={styles.stats}>
  <View style={styles.statItem}>
    <Text style={styles.statLabel}>Happiness Score</Text>
    <Text
      style={[
        styles.statValue,
        {
          color:
            happinessScore > 0
              ? "#10B981"
              : happinessScore < 0
              ? "#EF4444"
              : "#64748b",
        },
      ]}
    >
      {happinessScore.toFixed(2)}
    </Text>
  </View>

  <View style={styles.statItem}>
    <Text style={styles.statLabel}>Total Entries</Text>
    <Text style={styles.statValue}>{plottedPoints.length}</Text>
  </View>

  <View style={styles.statItem}>
    <Text style={styles.statLabel}>Days Tracked</Text>
    <Text style={styles.statValue}>
      {new Set(plottedPoints.map((p) => p.day)).size}
    </Text>
  </View>

  <View style={styles.statItem}>
    <Text style={styles.statLabel}>Top Emotion</Text>
    <Text style={styles.statValue}>
      {plottedPoints.length > 0
        ? Object.entries(EMOTION_BUCKETS).find(
            ([bucket]) =>
              bucket ===
              plottedPoints.reduce((acc, p) => {
                const count = plottedPoints.filter(
                  (x) => x.bucket === p.bucket,
                ).length;
                const accCount = plottedPoints.filter(
                  (x) => x.bucket === acc,
                ).length;
                return count > accCount ? p.bucket : acc;
              }),
          )?.[1].emoji || "—"
        : "—"}
        </Text>
        </View>
    </View>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f3f6fb",
  },
  contentContainer: {
    padding: 16,
  },
  graphCard: {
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
  graphTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#0f172a",
    marginBottom: 4,
  },
  graphSubtitle: {
    fontSize: 14,
    fontWeight: "400",
    color: "#64748b",
    marginBottom: 16,
  },
  graphContainer: {
    flexDirection: "column",
    marginBottom: 20,
  },
  plotContainer: {
    flexDirection: "row",
    alignItems: "flex-start",
    marginBottom: 0,
  },
  yAxisContainer: {
    width: 40,
    height: 280,
    justifyContent: "space-between",
    paddingTop: 20,
    paddingBottom: 40,
    position: "relative",
  },
  emojiLabel: {
    fontSize: 20,
    marginLeft: -8,
  },
  plotArea: {
    backgroundColor: "#f9fafb",
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#e5e7eb",
    position: "relative",
    overflow: "hidden",
  },
  axisLine: {
    position: "absolute",
    left: 0,
    top: 20,
    width: 1,
    height: 260,
    backgroundColor: "#0f172a",
  },
  axisLine2: {
    position: "absolute",
    left: 0,
    bottom: 40,
    width: "100%",
    height: 1,
    backgroundColor: "#0f172a",
  },
  xAxisContainer: {
    width: 340,
    height: 30,
    justifyContent: "flex-end",
    alignItems: "flex-end",
    position: "relative",
    marginLeft: 50,
  },
  axisLabel: {
    fontSize: 12,
    color: "#64748b",
    fontWeight: "500",
  },
  legend: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: "#e2e8f0",
  },
  legendItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  legendColor: {
    width: 10,
    height: 10,
    borderRadius: 50,
  },
  legendLabel: {
    fontSize: 12,
    fontWeight: "500",
    color: "#475569",
  },
  stats: {
    flexDirection: "row",
    gap: 12,
    marginTop: 16,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: "#e2e8f0",
  },
  statItem: {
    flex: 1,
    alignItems: "center",
    paddingVertical: 8,
  },
  statLabel: {
    fontSize: 11,
    fontWeight: "600",
    color: "#64748b",
    marginBottom: 4,
  },
  statValue: {
    fontSize: 16,
    fontWeight: "700",
    color: "#0f172a",
  },
});
