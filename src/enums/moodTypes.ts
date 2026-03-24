export interface EmotionHistory {
  journal_log: string;
  sentiment: string;
  sentiment_score: number;
  created_at: string;
}

export type MoodStats = {
  totalUniqueUsers: number;
  totalMoodEntries: number;
};

export type EmotionResponse = {
  label: string;
  score: number;
  suggestion: string;
};