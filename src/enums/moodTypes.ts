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

export type EmotionResponse = {
  label: string;
  score: number;
  suggestion: string;
};