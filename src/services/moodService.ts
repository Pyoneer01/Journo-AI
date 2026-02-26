import { supabase } from '../lib/supabase';

export const getCommunityPulse = async (mood: string) => {
  // 1. Record the user's mood (Anonymously)
  await supabase.from('community_moods').insert([{ emotion_label: mood }]);

  // 2. Get the global count using the RPC function
  const { data, error } = await supabase.rpc('get_mood_count', { search_label: mood });

  if (!error) {
    return data; 
  }
};