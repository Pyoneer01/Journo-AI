import React, { PropsWithChildren } from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleProp,
  StyleSheet,
  Text,
  TextInput,
  TextInputProps,
  View,
  ViewStyle,
} from 'react-native';
import Animated, { FadeInDown, FadeInUp } from 'react-native-reanimated';
import { palette, radius, shadow, spacing, typography } from '@/theme/tokens';

export function Screen({ children, style }: PropsWithChildren<{ style?: StyleProp<ViewStyle> }>) {
  return (
    <View style={[styles.screen, style]}>
      <View style={styles.backgroundBlobTop} />
      <View style={styles.backgroundBlobBottom} />
      {children}
    </View>
  );
}

export function SectionHeader({
  label,
  title,
  subtitle,
}: {
  label?: string;
  title: string;
  subtitle?: string;
}) {
  return (
    <Animated.View entering={FadeInUp.duration(500)} style={styles.sectionHeader}>
      {label ? <Text style={typography.sectionLabel}>{label}</Text> : null}
      <Text style={styles.sectionTitle}>{title}</Text>
      {subtitle ? <Text style={styles.sectionSubtitle}>{subtitle}</Text> : null}
    </Animated.View>
  );
}

export function Card({
  children,
  style,
  delay = 0,
}: PropsWithChildren<{ style?: StyleProp<ViewStyle>; delay?: number }>) {
  return (
    <Animated.View
      entering={FadeInDown.delay(delay).duration(420)}
      style={[styles.card, style]}
    >
      {children}
    </Animated.View>
  );
}

export function PrimaryButton({
  label,
  onPress,
  disabled,
  loading,
}: {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  loading?: boolean;
}) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || loading}
      style={({ pressed, hovered }) => [
        styles.primaryButton,
        (disabled || loading) && styles.buttonDisabled,
        hovered && styles.buttonHover,
        pressed && styles.buttonPressed,
      ]}
    >
      {loading ? <ActivityIndicator color="#fff" size="small" /> : <Text style={styles.primaryButtonText}>{label}</Text>}
    </Pressable>
  );
}

export function SecondaryButton({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.secondaryButton, pressed && styles.secondaryPressed]}>
      <Text style={styles.secondaryButtonText}>{label}</Text>
    </Pressable>
  );
}

export function InputField(props: TextInputProps) {
  return <TextInput {...props} placeholderTextColor={palette.textSoft} style={[styles.input, props.style]} />;
}

export function EmptyState({ title, description }: { title: string; description: string }) {
  return (
    <View style={styles.emptyState}>
      <Text style={styles.emptyTitle}>{title}</Text>
      <Text style={styles.emptyDescription}>{description}</Text>
    </View>
  );
}

export function ErrorState({ title, description }: { title: string; description: string }) {
  return (
    <View style={styles.errorState}>
      <Text style={styles.errorTitle}>{title}</Text>
      <Text style={styles.errorDescription}>{description}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: palette.background,
  },
  backgroundBlobTop: {
    position: 'absolute',
    top: -90,
    right: -70,
    width: 220,
    height: 220,
    borderRadius: 120,
    backgroundColor: '#e7f1ef',
    opacity: 0.65,
  },
  backgroundBlobBottom: {
    position: 'absolute',
    bottom: -80,
    left: -70,
    width: 210,
    height: 210,
    borderRadius: 120,
    backgroundColor: '#f0ebe3',
    opacity: 0.55,
  },
  sectionHeader: {
    gap: spacing.xs,
    marginBottom: spacing.sm,
  },
  sectionTitle: {
    ...typography.h1,
  },
  sectionSubtitle: {
    ...typography.body,
    color: palette.textSoft,
  },
  card: {
    backgroundColor: palette.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: palette.border,
    padding: spacing.md,
    ...shadow.card,
  },
  primaryButton: {
    backgroundColor: palette.primary,
    borderRadius: radius.md,
    paddingVertical: spacing.sm,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 48,
  },
  buttonHover: {
    opacity: 0.95,
  },
  buttonPressed: {
    transform: [{ scale: 0.985 }],
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  primaryButtonText: {
    color: '#ffffff',
    fontWeight: '700',
    fontSize: 15,
  },
  secondaryButton: {
    borderWidth: 1,
    borderColor: palette.border,
    borderRadius: radius.md,
    paddingVertical: spacing.sm,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 48,
    backgroundColor: palette.surface,
  },
  secondaryPressed: {
    backgroundColor: palette.surfaceMuted,
  },
  secondaryButtonText: {
    color: palette.text,
    fontWeight: '600',
    fontSize: 14,
  },
  input: {
    borderWidth: 1,
    borderColor: palette.border,
    borderRadius: radius.md,
    backgroundColor: palette.surfaceMuted,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    color: palette.text,
    fontSize: 16,
    fontWeight: '500',
  },
  emptyState: {
    borderRadius: radius.lg,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: palette.border,
    backgroundColor: palette.surface,
    gap: spacing.xs,
  },
  emptyTitle: {
    ...typography.h2,
    fontSize: 18,
  },
  emptyDescription: {
    ...typography.bodySmall,
  },
  errorState: {
    borderRadius: radius.lg,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: '#e8c5c5',
    backgroundColor: '#fff8f8',
    gap: spacing.xs,
  },
  errorTitle: {
    ...typography.h2,
    fontSize: 18,
    color: palette.negative,
  },
  errorDescription: {
    ...typography.bodySmall,
    color: '#9d5959',
  },
});
