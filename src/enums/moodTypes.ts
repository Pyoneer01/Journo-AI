export interface EmotionHistory {
  journal_log: string;
  sentiment: string;
  sentiment_score: number;
  created_at: string;
}

export interface EmotionHistoryGroup {
  day: string;
  entries: EmotionHistory[];
}

export type MoodStats = {
  totalUniqueUsers: number;
};

type MoodType = "positive" | "negative" | "neutral";

export type EmotionResponse = {
  label: string;
  score: number;
  suggestion: string;
  label_type: MoodType;
};