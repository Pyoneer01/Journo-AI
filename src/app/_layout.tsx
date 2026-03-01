import { Stack } from "expo-router";

export default function RootLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      {/* Auth Screens */}
      <Stack.Screen name="login" />
      <Stack.Screen name="signup" />

      {/* Main App (Tabs Group) */}
      <Stack.Screen name="(tabs)" />
    </Stack>
  );
}