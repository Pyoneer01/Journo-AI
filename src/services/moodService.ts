import { supabase } from '../lib/supabase'; 
import {signUpUser, signInUser} from './authService';

export const getCommunityPulse = async (mood: string) => {
  // 1. Get the current user's ID
  const { data: { user } } = await supabase.auth.getUser();
  const { data: { session } } = await supabase.auth.getSession();
  console.log("SESSION:", session);

  if (!user) {
    console.error("User must be logged in to record a mood");
    return null;
  }

  // 2. Record the user's mood
  // We include user_id so it passes your RLS "insert" policy
  const { error: insertError } = await supabase
    .from('community_moods')
    .insert([{ 
        emotion_label: mood, 
        user_id: user.id 
    }]);

  if (insertError) {
    console.error("Error inserting mood:", insertError.message);
    return null;
  }

  // 3. Get the global count using the RPC function
  // Using '1 month' as the timeframe we defined in the SQL
  // const { data, error: rpcError } = await supabase.rpc('get_mood_count', { 
  //   search_label: mood,
  //   time_window: '1 month' 
  // });

  const { data, error: rpcError } = await supabase.rpc('get_mood_count', { 
    search_label: mood,
  });

  if (rpcError) {
    console.error("Error fetching pulse:", rpcError.message);
    return null;
  }

  return data; // Returns the count
};