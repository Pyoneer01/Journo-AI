export interface EmotionHistory {
  journal_log: string;
  sentiment: string | null;
  sentiment_score: number | null;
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
