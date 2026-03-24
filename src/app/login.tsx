import { router } from "expo-router";
import { useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  SafeAreaView,
  StyleSheet,
  Text,
  TextInput,
  View,
  useColorScheme,
} from "react-native";
import {
  Colors,
  FontSizes,
  Radius,
  Shadows,
  Spacing,
} from "../constants/theme";
import { signInUser } from "../services/authService";

export default function LoginScreen() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const colorScheme = useColorScheme();
  const colors = colorScheme === "dark" ? Colors.dark : Colors.light;

  const handleLogin = async () => {
    if (!email || !password) {
      Alert.alert("Error", "Please enter email and password");
      return;
    }

    const { error } = await signInUser(email, password);

    if (error) {
      Alert.alert("Login Failed", error.message);
      return;
    }

    router.replace("./(tabs)/index");
  };

  const dynamicStyles = {
    screen: { ...styles.screen, backgroundColor: colors.background },
    card: { ...styles.card, backgroundColor: colors.background },
    title: { ...styles.title, color: colors.text },
    subtitle: { ...styles.subtitle, color: colors.muted },
    inputContainer: {
      ...styles.inputContainer,
      borderColor: colors.border,
      backgroundColor: colors.backgroundAlt,
    },
    input: { ...styles.input, color: colors.text },
    primaryButton: { ...styles.primaryButton, backgroundColor: colors.primary },
    primaryButtonText: styles.primaryButtonText,
    link: { ...styles.link, color: colors.primary },
  };

  return (
    <SafeAreaView style={dynamicStyles.screen}>
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <View style={dynamicStyles.card}>
          <Text style={dynamicStyles.title}>Welcome Back</Text>
          <Text style={dynamicStyles.subtitle}>
            Continue your journaling journey
          </Text>

          <View style={dynamicStyles.inputContainer}>
            <TextInput
              placeholder="Email"
              placeholderTextColor={colors.muted}
              autoCapitalize="none"
              keyboardType="email-address"
              value={email}
              onChangeText={setEmail}
              style={dynamicStyles.input}
            />
          </View>

          <View style={dynamicStyles.inputContainer}>
            <TextInput
              placeholder="Password"
              placeholderTextColor={colors.muted}
              secureTextEntry
              value={password}
              onChangeText={setPassword}
              style={dynamicStyles.input}
            />
          </View>

          <Pressable
            style={[dynamicStyles.primaryButton, styles.primaryButton]}
            onPress={handleLogin}
          >
            <Text style={dynamicStyles.primaryButtonText}>Sign In</Text>
          </Pressable>

          <Pressable onPress={() => router.push("/signup")}>
            <Text style={dynamicStyles.link}>
              Don&apos;t have an account? Create one
            </Text>
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  container: {
    flex: 1,
    justifyContent: "center",
    paddingHorizontal: Spacing.lg,
  },
  card: {
    borderRadius: Radius.lg,
    padding: Spacing.lg,
    ...Shadows.md,
  },
  title: {
    fontSize: FontSizes.xl,
    fontWeight: "700",
    textAlign: "center",
    marginBottom: Spacing.sm,
  },
  subtitle: {
    fontSize: FontSizes.sm,
    textAlign: "center",
    marginBottom: Spacing.lg,
  },
  inputContainer: {
    borderWidth: 1,
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.sm,
    marginBottom: Spacing.md,
  },
  input: {
    height: 48,
    fontSize: FontSizes.md,
    paddingVertical: Spacing.sm,
  },
  primaryButton: {
    paddingVertical: Spacing.md,
    borderRadius: Radius.md,
    alignItems: "center",
    marginTop: Spacing.md,
    marginBottom: Spacing.md,
  },
  primaryButtonText: {
    color: "#fff",
    fontSize: FontSizes.md,
    fontWeight: "700",
  },
  link: {
    marginTop: Spacing.sm,
    textAlign: "center",
    fontSize: FontSizes.sm,
    fontWeight: "600",
    paddingVertical: Spacing.sm,
  },
});
