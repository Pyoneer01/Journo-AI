import { Stack } from "expo-router";
import { SafeAreaView, StyleSheet, View } from "react-native";
import { Colors, Spacing } from "../constants/theme";

export default function RootLayout() {
  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <Stack
          screenOptions={{
            headerShown: false,
            contentStyle: styles.content,
          }}
        >
          {/* Auth Screens */}
          <Stack.Screen name="login" />
          <Stack.Screen name="signup" />

          {/* Main App (Tabs Group) */}
          <Stack.Screen name="(tabs)" />
        </Stack>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.light.background,
  },
  container: {
    flex: 1,
    paddingHorizontal: Spacing.md,
  },
  content: {
    backgroundColor: Colors.light.background,
  },
});
