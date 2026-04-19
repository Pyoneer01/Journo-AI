import { EmotionHistoryGroup } from '@/enums/moodTypes';
import { emotionBuckets, getEmotionBucket, palette, radius, spacing, typography } from '@/theme/tokens';
import React, { useEffect, useMemo } from 'react';
import { ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import Svg, { Circle, Line, Path } from 'react-native-svg';
import Animated, {
  FadeInDown,
  useAnimatedProps,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated';

const AnimatedPath = Animated.createAnimatedComponent(Path);

interface MoodGraphProps {
  moods: EmotionHistoryGroup[];
}

interface Point {
  x: number;
  y: number;
  sentiment: string | null;
  day: number;
  bucket: keyof typeof emotionBuckets;
}

const WIDTH = 720;
const HEIGHT = 280;
const PADDING = {
  top: 24,
  right: 24,
  bottom: 42,
  left: 48,
};

const extractDayFromDate = (dateString: string): number => {
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) {
    return 1;
  }
  return date.getDate();
};

const bucketKeys = Object.keys(emotionBuckets) as (keyof typeof emotionBuckets)[];

export const MoodGraph: React.FC<MoodGraphProps> = ({ moods }) => {
  const { width } = useWindowDimensions();

  const chartWidth = Math.max(width - 72, WIDTH);
  const plotWidth = chartWidth - PADDING.left - PADDING.right;
  const plotHeight = HEIGHT - PADDING.top - PADDING.bottom;

  const progress = useSharedValue(0);

  const points = useMemo<Point[]>(() => {
    const result: Point[] = [];

    moods.forEach((group) => {
      group.entries.forEach((entry) => {
        const day = extractDayFromDate(entry.created_at);
        const bucket = getEmotionBucket(entry.sentiment);
        const bucketIndex = bucketKeys.indexOf(bucket);

        const x = PADDING.left + (day / 30) * plotWidth;
        const y = PADDING.top + (bucketIndex / 4) * plotHeight;

        result.push({
          x,
          y,
          sentiment: entry.sentiment,
          day,
          bucket,
        });
      });
    });

    return result.sort((a, b) => a.day - b.day);
  }, [moods, plotHeight, plotWidth]);

  const pathData = useMemo(() => {
    if (!points.length) {
      return '';
    }

    return points
      .map((point, index) => `${index === 0 ? 'M' : 'L'} ${point.x} ${point.y}`)
      .join(' ');
  }, [points]);

  const pathLength = useMemo(() => {
    if (points.length < 2) {
      return 0;
    }

    let length = 0;
    for (let i = 1; i < points.length; i += 1) {
      const dx = points[i].x - points[i - 1].x;
      const dy = points[i].y - points[i - 1].y;
      length += Math.sqrt(dx * dx + dy * dy);
    }
    return length;
  }, [points]);

  useEffect(() => {
    progress.value = 0;
    progress.value = withDelay(150, withTiming(1, { duration: 900 }));
  }, [progress, points.length]);

  const animatedPathProps = useAnimatedProps(() => ({
    strokeDashoffset: pathLength * (1 - progress.value),
  }));

  const stats = useMemo(() => {
    const scoreMap: Record<keyof typeof emotionBuckets, number> = {
      veryPositive: 2,
      positive: 1,
      neutral: 0,
      negative: -1,
      veryNegative: -2,
    };

    if (!points.length) {
      return {
        happinessScore: 0,
        daysTracked: 0,
        topBucket: 'neutral' as keyof typeof emotionBuckets,
      };
    }

    const happinessScore = points.reduce((sum, point) => sum + scoreMap[point.bucket], 0) / points.length;

    const bucketCounts = points.reduce<Record<string, number>>((acc, point) => {
      acc[point.bucket] = (acc[point.bucket] ?? 0) + 1;
      return acc;
    }, {});

    const topBucket = (Object.entries(bucketCounts).sort((a, b) => b[1] - a[1])[0]?.[0] ?? 'neutral') as keyof typeof emotionBuckets;

    return {
      happinessScore,
      daysTracked: new Set(points.map((point) => point.day)).size,
      topBucket,
    };
  }, [points]);

  return (
    <Animated.View entering={FadeInDown.duration(420)} style={styles.wrapper}>
      <Text style={styles.title}>Emotional Timeline</Text>
      <Text style={styles.subtitle}>Your month at a glance, grouped by emotional intensity.</Text>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        <View style={[styles.chartContainer, { width: chartWidth, height: HEIGHT }]}>
          <Svg width={chartWidth} height={HEIGHT}>
            {[0, 1, 2, 3, 4].map((index) => {
              const y = PADDING.top + (index / 4) * plotHeight;
              return <Line key={`h-${index}`} x1={PADDING.left} y1={y} x2={chartWidth - PADDING.right} y2={y} stroke="#e3e8e6" strokeWidth={1} />;
            })}

            {[1, 5, 10, 15, 20, 25, 30].map((day) => {
              const x = PADDING.left + (day / 30) * plotWidth;
              return <Line key={`v-${day}`} x1={x} y1={PADDING.top} x2={x} y2={HEIGHT - PADDING.bottom} stroke="#eef2f0" strokeWidth={1} />;
            })}

            {pathData ? (
              <AnimatedPath
                d={pathData}
                stroke={palette.primary}
                strokeWidth={3}
                strokeLinecap="round"
                fill="none"
                strokeDasharray={pathLength}
                animatedProps={animatedPathProps}
              />
            ) : null}

            {points.map((point, index) => (
              <Circle key={`point-${index}`} cx={point.x} cy={point.y} r={5} fill={emotionBuckets[point.bucket].color} />
            ))}
          </Svg>

          {bucketKeys.map((bucket, index) => {
            const y = PADDING.top + (index / 4) * plotHeight;
            return (
              <Text key={`label-${bucket}`} style={[styles.yLabel, { top: y - 9 }]}>
                {emotionBuckets[bucket].label}
              </Text>
            );
          })}

          {[1, 5, 10, 15, 20, 25, 30].map((day) => {
            const x = PADDING.left + (day / 30) * plotWidth;
            return (
              <Text key={`x-${day}`} style={[styles.xLabel, { left: x - 11 }]}>
                {day}
              </Text>
            );
          })}
        </View>
      </ScrollView>

      <View style={styles.legend}>
        {bucketKeys.map((bucket) => (
          <View key={bucket} style={styles.legendItem}>
            <View style={[styles.legendSwatch, { backgroundColor: emotionBuckets[bucket].color }]} />
            <Text style={styles.legendText}>{emotionBuckets[bucket].label}</Text>
          </View>
        ))}
      </View>

      <View style={styles.statsRow}>
        <View style={styles.statCard}>
          <Text style={styles.statLabel}>Happiness Score</Text>
          <Text
            style={[
              styles.statValue,
              {
                color:
                  stats.happinessScore > 0 ? palette.positive : stats.happinessScore < 0 ? palette.negative : palette.textSecondary,
              },
            ]}
          >
            {stats.happinessScore.toFixed(2)}
          </Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statLabel}>Entries</Text>
          <Text style={styles.statValue}>{points.length}</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statLabel}>Days</Text>
          <Text style={styles.statValue}>{stats.daysTracked}</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statLabel}>Top Zone</Text>
          <Text style={styles.statValue}>{emotionBuckets[stats.topBucket].label}</Text>
        </View>
      </View>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    gap: spacing.sm,
  },
  title: {
    ...typography.h2,
  },
  subtitle: {
    ...typography.bodySmall,
    marginBottom: spacing.xs,
  },
  scrollContent: {
    paddingBottom: spacing.xs,
  },
  chartContainer: {
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: '#dfe5e3',
    backgroundColor: '#fafdfb',
    position: 'relative',
  },
  yLabel: {
    position: 'absolute',
    left: spacing.xs,
    fontSize: 11,
    fontWeight: '600',
    color: palette.textSoft,
  },
  xLabel: {
    position: 'absolute',
    bottom: spacing.xs,
    fontSize: 11,
    fontWeight: '600',
    color: palette.textSoft,
  },
  legend: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    paddingTop: spacing.xs,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  legendSwatch: {
    width: 10,
    height: 10,
    borderRadius: radius.pill,
  },
  legendText: {
    ...typography.meta,
  },
  statsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    paddingTop: spacing.xs,
  },
  statCard: {
    minWidth: 120,
    flex: 1,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: '#e0e5e4',
    padding: spacing.sm,
    backgroundColor: palette.surface,
  },
  statLabel: {
    ...typography.meta,
    marginBottom: spacing.xxs,
  },
  statValue: {
    ...typography.body,
    color: palette.text,
    fontWeight: '700',
  },
});
