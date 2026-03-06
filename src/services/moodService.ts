import { supabase } from "../lib/supabase";

export const recordMood = async (mood: string): Promise<boolean> => {
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    console.error("User must be logged in to record a mood");
    return false;
  }

  const { error } = await supabase.from("community_moods").insert([
    {
      emotion_label: mood,
      user_id: user.id,
    },
  ]);

  if (error) {
    console.error("Error inserting mood:", error.message);
    return false;
  }

  return true;
};

export const fetchCommunityPulseCount = async (
  mood: string
): Promise<number | null> => {
  const { data, error } = await supabase.rpc("get_mood_count", {
    search_label: mood,
  });

  if (error) {
    console.error("Error fetching pulse:", error.message);
    return null;
  }

  return data;
};
