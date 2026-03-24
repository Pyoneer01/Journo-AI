import { StyleSheet, Text, TextProps, useColorScheme } from "react-native";
import {
  Colors,
  FontSizes,
  FontWeights,
  LineHeights,
  Spacing,
} from "../constants/theme";

type Variant =
  | "h1"
  | "h2"
  | "h3"
  | "subtitle"
  | "body"
  | "bodySm"
  | "muted"
  | "caption";

interface ThemedTextProps extends TextProps {
  variant?: Variant;
  align?: "auto" | "left" | "right" | "center" | "justify";
  color?:
    | "primary"
    | "accent"
    | "text"
    | "muted"
    | "error"
    | "success"
    | "warning";
  weight?: "light" | "normal" | "medium" | "semibold" | "bold" | "extrabold";
}

export function ThemedText({
  variant = "body",
  align = "left",
  color = "text",
  weight,
  style,
  ...props
}: ThemedTextProps) {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";
  const themeColors = isDark ? Colors.dark : Colors.light;

  // Map color prop to actual color value
  const getCOLOR = () => {
    switch (color) {
      case "primary":
        return themeColors.primary;
      case "accent":
        return themeColors.accent;
      case "muted":
        return themeColors.muted;
      case "error":
        return themeColors.error;
      case "success":
        return themeColors.success;
      case "warning":
        return themeColors.warning;
      default:
        return themeColors.text;
    }
  };

  const textColor = getCOLOR();
  const variantStyles = styles[variant];
  const fontWeight = weight ? FontWeights[weight] : undefined;

  return (
    <Text
      style={[
        styles.base,
        variantStyles,
        { color: textColor, textAlign: align },
        fontWeight && { fontWeight },
        style,
      ]}
      {...props}
    />
  );
}

// Alias for backward compatibility with "type" prop usage
export default ThemedText;

const styles = StyleSheet.create({
  base: {
    marginBottom: Spacing.sm / 2,
  },

  h1: {
    fontSize: FontSizes.xxxl,
    fontWeight: FontWeights.bold,
    letterSpacing: -1,
    lineHeight: FontSizes.xxxl * LineHeights.tight,
  },

  h2: {
    fontSize: FontSizes.xxl,
    fontWeight: FontWeights.bold,
    letterSpacing: -0.5,
    lineHeight: FontSizes.xxl * LineHeights.tight,
  },

  h3: {
    fontSize: FontSizes.xl,
    fontWeight: FontWeights.semibold,
    letterSpacing: -0.25,
    lineHeight: FontSizes.xl * LineHeights.tight,
  },

  subtitle: {
    fontSize: FontSizes.lg,
    fontWeight: FontWeights.medium,
    letterSpacing: -0.2,
    lineHeight: FontSizes.lg * LineHeights.normal,
  },

  body: {
    fontSize: FontSizes.md,
    fontWeight: FontWeights.normal,
    lineHeight: FontSizes.md * LineHeights.normal,
  },

  bodySm: {
    fontSize: FontSizes.sm,
    fontWeight: FontWeights.normal,
    lineHeight: FontSizes.sm * LineHeights.normal,
  },

  muted: {
    fontSize: FontSizes.sm,
    fontWeight: FontWeights.normal,
    lineHeight: FontSizes.sm * LineHeights.normal,
    opacity: 0.7,
  },

  caption: {
    fontSize: FontSizes.xs,
    fontWeight: FontWeights.normal,
    lineHeight: FontSizes.xs * LineHeights.tight,
    opacity: 0.6,
  },
});
