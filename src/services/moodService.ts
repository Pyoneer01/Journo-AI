import { supabase } from "../lib/supabase";
import { EmotionHistoryGroup, MoodStats } from "../enums/moodTypes";

const fetchUser = async () => {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    console.error("User must be logged in to record a mood");
    return false;
  }
  return user;
};

export const recordMood = async (text: string, emotion_label: string|null, emotion_score: number|null): Promise<boolean> => {

  const user = await fetchUser();
  if (!user) {
    return false;
  }

  const { error } = await supabase.from("community_moods").insert([
    {
      journal_log: text,
      sentiment: emotion_label,
      sentiment_score: emotion_score,
      user_id: user.id,
    },
  ]);

  if (error) {
    console.error("Error inserting mood:", error.message);
    return false;
  }

  return true;
};

//fetches the count of unique users who have logged a specific mood in the last month for the community pulse feature

export const fetchCommunityPulseCount = async (
  mood: string
): Promise<MoodStats | null> => {
  const user = await fetchUser();
  if (!user) {
    return null;
  }
  const { data, error } = await supabase.rpc("get_mood_count", {
    search_label: mood,
  });

  if (error) {
    console.error("Error fetching pulse:", error.message);
    return null;
  }

  const result = data?.[0];

    return {
      totalUniqueUsers: result?.total_unique_users ?? 0
  };
};

//fetches recent moods for the logged in user, grouped by day, with sentiment analysis results if available

export const fetchRecentMoods = async (): Promise<EmotionHistoryGroup[] | null> => {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    console.error("User must be logged in to get emotion history");
    return null;
  }
  const { data, error } = await supabase.rpc("get_emotion_history", {
    profile_id: user.id
});
if (error) {
  console.error("Error fetching emotion history:", error.message);
  return null;
}
  return data as EmotionHistoryGroup[];
};
