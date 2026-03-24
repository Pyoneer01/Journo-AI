import { Colors, FontSizes, Radius, Spacing } from "@/constants/theme";
import { signOutUser } from "@/services/authService";
import { Tabs, useRouter } from "expo-router";
import React from "react";
import {
    Alert,
    Pressable,
    StyleSheet,
    Text,
    useColorScheme,
} from "react-native";

export default function TabLayout() {
  const router = useRouter();
  const colorScheme = useColorScheme();
  const colors = colorScheme === "dark" ? Colors.dark : Colors.light;

  const handleLogout = async () => {
    const { error } = await signOutUser();

    if (error) {
      Alert.alert("Logout Failed", error.message);
      return;
    }

    router.replace("/login");
  };

  return (
    <Tabs
      screenOptions={{
        headerRight: () => (
          <Pressable
            onPress={handleLogout}
            style={[
              styles.logoutButton,
              { backgroundColor: `${colors.error}20` },
            ]}
          >
            <Text style={[styles.logoutText, { color: colors.error }]}>
              Logout
            </Text>
          </Pressable>
        ),
      }}
    >
      <Tabs.Screen name="index" options={{ title: "Home" }} />
      <Tabs.Screen name="journal" options={{ title: "Journal" }} />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  logoutButton: {
    marginRight: Spacing.sm,
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    borderRadius: Radius.sm,
  },
  logoutText: {
    fontWeight: "700",
    fontSize: FontSizes.xs,
  },
});
