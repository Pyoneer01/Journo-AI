import React, { useEffect, useMemo, useState } from 'react';
import {
  Image,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { supabase } from '@/lib/supabase';
import { Card, InputField, PrimaryButton, Screen, SectionHeader } from '@/components/ui/primitives';
import { palette, radius, spacing, typography } from '@/theme/tokens';

export default function HomeScreen() {
  const router = useRouter();
  const { width } = useWindowDimensions();

  const [entry, setEntry] = useState('');
  const [username, setUsername] = useState('');

  const maxWidth = useMemo(() => (width > 920 ? 820 : width - spacing.lg), [width]);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setUsername(data.session?.user.user_metadata?.username ?? '');
    });

    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      setUsername(session?.user.user_metadata?.username ?? '');
    });

    return () => sub.subscription.unsubscribe();
  }, []);

  const handleSave = () => {
    const value = entry.trim();
    if (!value) {
      return;
    }

    router.push({
      pathname: '/journal',
      params: { initialText: value },
    });
    setEntry('');
  };

  return (
    <Screen>
      <KeyboardAvoidingView
        style={styles.keyboardContainer}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <View style={[styles.centered, { width: maxWidth }]}>
            <Animated.View entering={FadeInDown.duration(500)} style={styles.heroCard}>
              <Image source={require('@/assets/images/journo_app_home.jpg')} style={styles.heroImage} />
              <View style={styles.heroOverlay} />
              <View style={styles.heroContent}>
                <Text style={styles.kicker}>Daily Check-In</Text>
                <Text style={styles.heroTitle}>Pause and listen to your inner weather.</Text>
              </View>
            </Animated.View>

            <Card delay={60} style={styles.journalCard}>
              <SectionHeader
                label="Start Writing"
                title={username ? `How are you feeling, ${username}?` : 'How are you feeling today?'}
                subtitle="Write freely and let Journo AI turn your words into emotional insights."
              />

              <View style={styles.aiChip}>
                <Feather name="cpu" size={15} color={palette.info} />
                <Text style={styles.aiChipText}>Sentiment assistant is active and ready.</Text>
              </View>

              <InputField
                value={entry}
                onChangeText={setEntry}
                multiline
                textAlignVertical="top"
                placeholder="Try: Today I felt calmer after my evening walk..."
                style={styles.journalInput}
              />

              <PrimaryButton label="Save Entry" onPress={handleSave} disabled={!entry.trim()} />
            </Card>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  keyboardContainer: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: spacing.md,
    paddingTop: spacing.md,
    paddingBottom: spacing.xl,
    alignItems: 'center',
  },
  centered: {
    gap: spacing.md,
  },
  heroCard: {
    height: 232,
    borderRadius: radius.xl,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#dce6e4',
  },
  heroImage: {
    width: '100%',
    height: '100%',
    position: 'absolute',
  },
  heroOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(23, 39, 40, 0.42)',
  },
  heroContent: {
    padding: spacing.lg,
    justifyContent: 'flex-end',
    flex: 1,
  },
  kicker: {
    ...typography.sectionLabel,
    color: '#d8eeea',
  },
  heroTitle: {
    ...typography.h1,
    color: '#f5fbfa',
  },
  journalCard: {
    gap: spacing.md,
  },
  aiChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    backgroundColor: '#edf3fb',
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: '#d6e1f2',
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.sm,
    alignSelf: 'flex-start',
  },
  aiChipText: {
    ...typography.bodySmall,
    color: palette.info,
    fontWeight: '600',
  },
  journalInput: {
    minHeight: 170,
    borderRadius: radius.lg,
    lineHeight: 24,
  },
});
