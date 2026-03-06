import { supabase } from '@/lib/supabase';

export const signUpUser = async (name: string, email: string, password: string) => {
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
    data: { username: name },
  },
  });

  if (error) return { error };

  if (!data.user) {
    return { error: new Error("User not returned") };
  }

  const { error: profileError } = await supabase
    .from("profiles")
    .insert({
      id: data.user.id,
      username: name,
    });

  if (profileError) return { error: profileError };

  return { user: data.user };
};

export const signInUser = async (email: string, password: string) => {
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error) {
    return { error };
  }
  return { user: data.user };
};

export const signOutUser = async () => {
  const { error } = await supabase.auth.signOut();

  if (error) {
    return { error };
  }

  return { error: null };
};
