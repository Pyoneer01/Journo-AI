import { Platform } from "react-native";

/**
 * Professional, modern design system
 * Elegant with premium feel
 */

/* ================= COLORS ================= */

const palette = {
  // Primary Brand Colors
  primary: "#4A6FA5",
  primaryLight: "#6B8FBF",
  primaryDark: "#2D4A6B",

  // Accent/Success Colors
  accent: "#7FB069",
  accentLight: "#9FCC8A",
  accentDark: "#5A8647",

  // Semantic Colors
  error: "#DC2626",
  errorLight: "#FEE2E2",
  success: "#059669",
  warning: "#D97706",
  info: "#0284C7",

  // Neutral/Background
  backgroundLight: "#FFFFFF",
  backgroundDark: "#0F1113",
  backgroundLightAlt: "#F9FAFB",
  backgroundDarkAlt: "#1A1D21",

  // Text
  textLight: "#111827",
  textDark: "#F9FAFB",

  // Muted Text
  mutedLight: "#6B7280",
  mutedDark: "#9CA3AF",

  // Borders
  borderLight: "#E5E7EB",
  borderDark: "#2D3139",
  borderLightAlt: "#D1D5DB",
  borderDarkAlt: "#404854",
};

export const Colors = {
  light: {
    primary: palette.primary,
    primaryLight: palette.primaryLight,
    primaryDark: palette.primaryDark,
    accent: palette.accent,
    accentLight: palette.accentLight,
    accentDark: palette.accentDark,
    background: palette.backgroundLight,
    backgroundAlt: palette.backgroundLightAlt,
    text: palette.textLight,
    textSecondary: palette.mutedLight,
    muted: palette.mutedLight,
    border: palette.borderLight,
    borderAlt: palette.borderLightAlt,
    error: palette.error,
    errorLight: palette.errorLight,
    success: palette.success,
    warning: palette.warning,
    info: palette.info,

    tint: palette.primary,
    icon: palette.mutedLight,
    iconAlt: palette.textLight,
    tabIconDefault: palette.mutedLight,
    tabIconSelected: palette.primary,
  },
  dark: {
    primary: palette.primaryLight,
    primaryLight: palette.primaryLight,
    primaryDark: palette.primaryDark,
    accent: palette.accentLight,
    accentLight: palette.accentLight,
    accentDark: palette.accentDark,
    background: palette.backgroundDark,
    backgroundAlt: palette.backgroundDarkAlt,
    text: palette.textDark,
    textSecondary: palette.mutedDark,
    muted: palette.mutedDark,
    border: palette.borderDark,
    borderAlt: palette.borderDarkAlt,
    error: palette.error,
    errorLight: palette.errorLight,
    success: palette.success,
    warning: palette.warning,
    info: palette.info,

    tint: palette.textDark,
    icon: palette.mutedDark,
    iconAlt: palette.textDark,
    tabIconDefault: palette.mutedDark,
    tabIconSelected: palette.textDark,
  },
};

/* ================= TYPOGRAPHY ================= */

export const Fonts = Platform.select({
  ios: {
    sans: "system-ui",
    serif: "ui-serif",
    rounded: "ui-rounded",
    mono: "ui-monospace",
  },
  default: {
    sans: "normal",
    serif: "serif",
    rounded: "normal",
    mono: "monospace",
  },
  web: {
    sans: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
    serif: "Georgia, 'Times New Roman', serif",
    rounded:
      "'SF Pro Rounded', 'Hiragino Maru Gothic ProN', Meiryo, sans-serif",
    mono: "SFMono-Regular, Menlo, Monaco, Consolas, 'Courier New', monospace",
  },
});

export const FontSizes = {
  xs: 12,
  sm: 14,
  md: 16,
  lg: 20,
  xl: 24,
  xxl: 32,
  xxxl: 40,
};

export const FontWeights = {
  light: "300" as const,
  normal: "400" as const,
  medium: "500" as const,
  semibold: "600" as const,
  bold: "700" as const,
  extrabold: "800" as const,
};

export const LineHeights = {
  tight: 1.2,
  normal: 1.5,
  relaxed: 1.75,
  loose: 2,
};

/* ================= SPACING ================= */

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
};

/* ================= BORDER RADIUS ================= */

export const Radius = {
  none: 0,
  sm: 6,
  md: 10,
  lg: 16,
  xl: 24,
  full: 9999,
};

/* ================= SHADOWS ================= */

export const Shadows = {
  none: {
    shadowColor: "transparent",
    shadowOpacity: 0,
    shadowRadius: 0,
    shadowOffset: { width: 0, height: 0 },
    elevation: 0,
  },
  sm: {
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  md: {
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4,
  },
  lg: {
    shadowColor: "#000",
    shadowOpacity: 0.12,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 8 },
    elevation: 8,
  },
};
