import React from 'react';
import { Alert, Pressable, StyleSheet, Text } from 'react-native';
import { Tabs, useRouter } from 'expo-router';
import { Feather } from '@expo/vector-icons';
import { signOutUser } from '@/services/authService';
import { palette, radius, shadow, spacing } from '@/theme/tokens';

export default function TabLayout() {
  const router = useRouter();

  const handleLogout = async () => {
    const { error } = await signOutUser();

    if (error) {
      Alert.alert('Logout Failed', error.message);
      return;
    }

    router.replace('/login');
  };

  return (
    <Tabs
      screenOptions={({ route }) => ({
        sceneStyle: { backgroundColor: palette.background },
        headerStyle: {
          backgroundColor: palette.background,
        },
        headerShadowVisible: false,
        headerTitleStyle: {
          fontSize: 18,
          fontWeight: '700',
          color: palette.text,
        },
        tabBarStyle: styles.tabBar,
        tabBarActiveTintColor: palette.primary,
        tabBarInactiveTintColor: palette.textSoft,
        tabBarLabelStyle: styles.tabBarLabel,
        tabBarIcon: ({ color, size, focused }) => {
          const iconMap: Record<string, keyof typeof Feather.glyphMap> = {
            index: 'home',
            journal: 'edit-3',
            'mood-graph': 'bar-chart-2',
          };

          return <Feather name={iconMap[route.name] ?? 'circle'} color={color} size={focused ? size + 1 : size} />;
        },
        headerRight: () => (
          <Pressable onPress={handleLogout} style={({ pressed }) => [styles.logoutButton, pressed && styles.logoutPressed]}>
            <Feather name="log-out" size={14} color={palette.negative} />
            <Text style={styles.logoutText}>Logout</Text>
          </Pressable>
        ),
      })}
    >
      <Tabs.Screen name="index" options={{ title: 'Home' }} />
      <Tabs.Screen name="journal" options={{ title: 'Journal' }} />
      <Tabs.Screen name="mood-graph" options={{ title: 'Mood Graph' }} />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    height: 66,
    paddingTop: spacing.xs,
    paddingBottom: spacing.xs,
    borderTopWidth: 1,
    borderTopColor: palette.border,
    backgroundColor: palette.surface,
    ...shadow.soft,
  },
  tabBarLabel: {
    fontSize: 12,
    fontWeight: '600',
  },
  logoutButton: {
    marginRight: spacing.md,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: radius.pill,
    backgroundColor: '#fff0f0',
    borderWidth: 1,
    borderColor: '#f0d4d4',
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  logoutPressed: {
    opacity: 0.8,
  },
  logoutText: {
    color: palette.negative,
    fontWeight: '700',
    fontSize: 12,
  },
});
