import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import React, { useEffect } from 'react';
import { useColorScheme } from 'react-native';
import { Tabs } from 'expo-router';

export default function Layout() {
  const colorScheme = useColorScheme();
  useEffect(() => {
    console.log('✅ SUPABASE_URL:', process.env.EXPO_PUBLIC_SUPABASE_URL ? 'loaded' : 'MISSING');
    console.log('✅ SUPABASE_ANON_KEY:', process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY ? 'loaded' : 'MISSING');
  }, []);
  return (
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      <Tabs />
    </ThemeProvider>
  );
}
