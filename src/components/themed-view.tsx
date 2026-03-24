import { useThemeColor } from "@/hooks/use-theme-color";
import { StyleSheet, View, type ViewProps } from "react-native";
import { Radius, Shadows, Spacing } from "../constants/theme";

export type ThemedViewProps = ViewProps & {
  lightColor?: string;
  darkColor?: string;
  variant?: "default" | "card" | "container" | "section";
};

export function ThemedView({
  style,
  lightColor,
  darkColor,
  variant = "default",
  ...otherProps
}: ThemedViewProps) {
  const backgroundColor = useThemeColor(
    { light: lightColor, dark: darkColor },
    "background",
  );

  return (
    <View
      style={[{ backgroundColor }, styles.base, styles[variant], style]}
      {...otherProps}
    />
  );
}

const styles = StyleSheet.create({
  base: {
    width: "100%",
  },

  container: {
    flex: 1,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.md,
  },

  section: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    marginBottom: Spacing.md,
  },

  card: {
    padding: Spacing.md,
    borderRadius: Radius.md,
    ...Shadows.sm,
  },

  default: {},
});
