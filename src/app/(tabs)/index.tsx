import { HelloWave } from "@/components/hello-wave";
import ParallaxScrollView from "@/components/parallax-scroll-view";
import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { Colors, FontSizes, Radius, Shadows, Spacing } from "@/constants/theme";
import { supabase } from "@/lib/supabase";
import { Feather } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
    Image,
    StyleSheet,
    TextInput,
    TouchableOpacity,
    View,
    useColorScheme,
} from "react-native";

export default function HomeScreen() {
  const router = useRouter();
  const colorScheme = useColorScheme();
  const colors = colorScheme === "dark" ? Colors.dark : Colors.light;
  const [entry, setEntry] = useState("");
  const [username, setUsername] = useState("");

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setUsername(data.session?.user.user_metadata?.username ?? "");
    });

    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      setUsername(session?.user.user_metadata?.username ?? "");
    });

    return () => sub.subscription.unsubscribe();
  }, []);

  const handleSave = async () => {
    if (!entry.trim()) return;
    try {
      router.push({
        pathname: "/journal",
        params: { initialText: entry },
      });
    } catch (err) {
      console.error(err);
    }
    setEntry("");
  };

  const dynamicStyles = {
    insightCard: {
      ...styles.insightCard,
      backgroundColor: `${colors.primary}15`,
      borderColor: `${colors.primary}30`,
    },
    insightTitle: {
      ...styles.insightTitle,
      color: colors.primary,
    },
    journalInput: {
      ...styles.journalInput,
      color: colors.text,
      backgroundColor: colors.backgroundAlt,
      borderColor: colors.border,
    },
    saveButton: {
      ...styles.saveButton,
      backgroundColor: colors.primary,
    },
  };

  return (
    <ParallaxScrollView
      headerBackgroundColor={{ light: "#D1E8FF", dark: "#1D3D47" }}
      headerImage={
        <Image
          source={require("@/assets/images/journo_app_home.jpg")}
          style={styles.headerIcon}
        />
      }
    >
      <ThemedView style={styles.titleContainer}>
        <ThemedText variant="h2">Journal</ThemedText>
        <HelloWave />
      </ThemedView>

      <ThemedView style={styles.stepContainer}>
        <ThemedText variant="subtitle">Today&apos;s Reflection</ThemedText>

        {/* AI Insight Card */}
        <View style={dynamicStyles.insightCard}>
          <Feather
            name="cpu"
            size={20}
            color={colors.primary}
            style={{ marginRight: 10 }}
          />
          <View style={{ flex: 1 }}>
            <ThemedText
              variant="bodySm"
              weight="semibold"
              style={dynamicStyles.insightTitle}
            >
              Edge AI Active
            </ThemedText>
            <ThemedText variant="bodySm" color="muted">
              {username
                ? `What's on your mind, ${username}?`
                : "What's on your mind?"}
            </ThemedText>
          </View>
        </View>

        {/* Journal Input */}
        <View style={dynamicStyles.journalInput}>
          <TextInput
            style={[styles.inputText, { color: colors.text }]}
            placeholder="What's on your mind? Share your thoughts, feelings, and emotions..."
            placeholderTextColor={colors.muted}
            multiline
            numberOfLines={6}
            value={entry}
            onChangeText={setEntry}
          />
        </View>

        {/* Action Button */}
        <TouchableOpacity style={dynamicStyles.saveButton} onPress={handleSave}>
          <ThemedText style={styles.saveButtonText} weight="semibold">
            Save Entry
          </ThemedText>
          <Feather name="arrow-right" size={18} color="white" />
        </TouchableOpacity>
      </ThemedView>
    </ParallaxScrollView>
  );
}

const styles = StyleSheet.create({
  titleContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
    marginHorizontal: Spacing.md,
    marginTop: Spacing.md,
  },
  stepContainer: {
    gap: Spacing.md,
    marginBottom: Spacing.lg,
    paddingHorizontal: Spacing.md,
  },
  headerIcon: {
    height: "100%",
    width: "100%",
    bottom: 0,
    left: 0,
    position: "absolute",
  },
  insightCard: {
    flexDirection: "row",
    alignItems: "center",
    padding: Spacing.md,
    borderRadius: Radius.md,
    borderWidth: 1,
    marginTop: Spacing.sm,
    ...Shadows.sm,
  },
  insightTitle: {
    fontSize: FontSizes.sm,
    fontWeight: "600",
    marginBottom: 2,
  },
  journalInput: {
    borderRadius: Radius.md,
    marginTop: Spacing.md,
    borderWidth: 1,
    ...Shadows.sm,
  },
  inputText: {
    padding: Spacing.md,
    fontSize: FontSizes.md,
    textAlignVertical: "top",
  },
  saveButton: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    padding: Spacing.md,
    borderRadius: Radius.md,
    marginTop: Spacing.md,
    gap: Spacing.sm,
    ...Shadows.md,
  },
  saveButtonText: {
    color: "white",
    fontSize: FontSizes.md,
  },
});
