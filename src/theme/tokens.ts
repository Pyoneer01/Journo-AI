import { Platform, TextStyle, ViewStyle } from 'react-native';

export const spacing = {
  xxs: 4,
  xs: 8,
  sm: 12,
  md: 16,
  lg: 24,
  xl: 32,
} as const;

export const radius = {
  sm: 10,
  md: 14,
  lg: 18,
  xl: 24,
  pill: 999,
} as const;

export const palette = {
  background: '#f7f8f6',
  backgroundAlt: '#f1f3f0',
  surface: '#ffffff',
  surfaceMuted: '#f8faf8',
  text: '#182224',
  textSecondary: '#5d6a6f',
  textSoft: '#7c8a90',
  border: '#e4e8e7',
  shadow: '#223034',
  primary: '#1f7a70',
  primarySoft: '#d7ece8',
  positive: '#4f8a64',
  negative: '#c26b6b',
  warning: '#d18b50',
  info: '#6a83c8',
} as const;

export const fontFamily = Platform.select({
  ios: {
    heading: 'Avenir Next',
    body: 'Avenir',
  },
  android: {
    heading: 'sans-serif-medium',
    body: 'sans-serif',
  },
  default: {
    heading: 'system-ui',
    body: 'system-ui',
  },
  web: {
    heading: "'Avenir Next', 'Segoe UI', 'Helvetica Neue', sans-serif",
    body: "'Inter', 'Segoe UI', 'Helvetica Neue', sans-serif",
  },
});

export const typography: Record<string, TextStyle> = {
  hero: {
    fontFamily: fontFamily.heading,
    fontSize: 32,
    lineHeight: 38,
    fontWeight: '700',
    color: palette.text,
  },
  h1: {
    fontFamily: fontFamily.heading,
    fontSize: 26,
    lineHeight: 32,
    fontWeight: '700',
    color: palette.text,
  },
  h2: {
    fontFamily: fontFamily.heading,
    fontSize: 20,
    lineHeight: 26,
    fontWeight: '700',
    color: palette.text,
  },
  sectionLabel: {
    fontFamily: fontFamily.body,
    fontSize: 12,
    lineHeight: 16,
    letterSpacing: 0.8,
    textTransform: 'uppercase',
    fontWeight: '700',
    color: palette.textSoft,
  },
  body: {
    fontFamily: fontFamily.body,
    fontSize: 16,
    lineHeight: 23,
    fontWeight: '500',
    color: palette.textSecondary,
  },
  bodySmall: {
    fontFamily: fontFamily.body,
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '500',
    color: palette.textSecondary,
  },
  meta: {
    fontFamily: fontFamily.body,
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '600',
    color: palette.textSoft,
  },
};

export const shadow = {
  card: {
    shadowColor: palette.shadow,
    shadowOpacity: 0.08,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 8 },
    elevation: 4,
  } satisfies ViewStyle,
  soft: {
    shadowColor: palette.shadow,
    shadowOpacity: 0.05,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  } satisfies ViewStyle,
};

export const emotionAccent: Record<string, string> = {
  annoyance: '#efb7a4',
  approval: '#9bcfbc',
  joy: '#f2c88f',
  sadness: '#9db7d6',
  anger: '#dc9c98',
  fear: '#b7abcf',
  surprise: '#9dcfc6',
  disgust: '#8dbdaa',
  neutral: '#c8cdcf',
  admiration: '#d9b2c7',
  amusement: '#efc69f',
  caring: '#e8c2ba',
  confusion: '#bec5ca',
  curiosity: '#a3cad0',
  desire: '#e9b89f',
  disappointment: '#b9b0c9',
  disapproval: '#c99797',
  embarrassment: '#d8b8ad',
  excitement: '#e8c49a',
  gratitude: '#a5cab4',
  grief: '#a6adc9',
  love: '#deb8c7',
  nervousness: '#bfbbb1',
  optimism: '#bfd59c',
  pride: '#c7b3bf',
  realization: '#a8c8c9',
  relief: '#aed2c1',
  remorse: '#bca9c3',
};

export const emotionBuckets = {
  veryPositive: {
    label: 'Very Positive',
    color: '#4f8a64',
    emotions: ['joy', 'admiration', 'amusement', 'caring', 'excitement', 'gratitude', 'love', 'optimism', 'pride', 'relief', 'approval'],
  },
  positive: {
    label: 'Positive',
    color: '#6a83c8',
    emotions: ['curiosity', 'desire', 'realization', 'surprise'],
  },
  neutral: {
    label: 'Neutral',
    color: '#9ba5aa',
    emotions: ['neutral', 'confusion'],
  },
  negative: {
    label: 'Negative',
    color: '#d18b50',
    emotions: ['sadness', 'disappointment', 'disapproval', 'embarrassment', 'nervousness', 'annoyance'],
  },
  veryNegative: {
    label: 'Very Negative',
    color: '#c26b6b',
    emotions: ['anger', 'fear', 'disgust', 'grief', 'remorse'],
  },
} as const;

export type EmotionBucketKey = keyof typeof emotionBuckets;

export const getEmotionBucket = (emotion?: string | null): EmotionBucketKey => {
  const normalized = (emotion ?? '').toLowerCase().trim();
  if (!normalized) {
    return 'neutral';
  }

  const found = (Object.keys(emotionBuckets) as EmotionBucketKey[]).find((bucket) => {
    const bucketEmotions = emotionBuckets[bucket].emotions as readonly string[];
    return bucketEmotions.includes(normalized);
  });

  return found ?? 'neutral';
};
