import { HelloWave } from "@/components/HelloWave";
import ParallaxScrollView from "@/components/ParallaxScrollView";
import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { supabase } from "@/lib/supabase";
import { useEffect, useState } from "react";
import {
  Image,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

import { Feather } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useThemeColor } from "@/hooks/use-theme-color";
import EmotionRecorder from "@/components/EmotionRecorder";

export default function HomeScreen() {
  const router = useRouter();
  const [entry, setEntry] = useState("");
  const [username, setUsername] = useState("");

  const textColor = useThemeColor({}, 'text');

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
    if (!entry.trim()){
      console.log("Empty entry, not saving");
      return;
    }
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
        <ThemedText type="title">Journal</ThemedText>
        <HelloWave />
      </ThemedView>

      <ThemedView style={styles.stepContainer}>
        <ThemedText type="subtitle">Today’s Reflection</ThemedText>

        {/* Sentiment Insight Card - The "AI" Placeholder */}
        <View style={styles.insightCard}>
          <Feather
            name="cpu"
            size={20}
            color="#6366f1"
            style={{ marginRight: 10 }}
          />
          <View>
            <ThemedText style={styles.insightTitle}>Edge AI Active</ThemedText>
            <ThemedText style={styles.insightSub}>
              {username
                ? `What's on your mind, ${username}?`
                : "What's on your mind?"}
            </ThemedText>
          </View>
        </View>

        {/* The Journal Input */}
        <TextInput
          style={[styles.journalInput,
              {color: textColor}]}
          placeholder="What’s on your mind?"
          placeholderTextColor="#9ca3af"
          multiline
          value={entry}
          onChangeText={setEntry}
        />

        {/* Action Button */}
        <TouchableOpacity style={styles.saveButton} onPress={handleSave}>
          <ThemedText style={styles.saveButtonText}>Save Entry</ThemedText>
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
    gap: 8,
    marginHorizontal: 16,
    marginTop: 16,
  },
  stepContainer: {
    gap: 12,
    marginBottom: 8,
    paddingHorizontal: 16,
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
    backgroundColor: "rgba(99, 102, 241, 0.1)",
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "rgba(99, 102, 241, 0.2)",
    marginTop: 8,
  },
  insightTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: "#6366f1",
  },
  insightSub: {
    fontSize: 12,
    opacity: 0.7,
  },
  journalInput: {
    minHeight: 150,
    fontSize: 16,
    // color: "white",
    backgroundColor: "rgba(150, 150, 150, 0.05)",
    borderRadius: 12,
    padding: 16,
    textAlignVertical: "top",
    marginTop: 8,
  },
  saveButton: {
    backgroundColor: "#6366f1",
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    padding: 16,
    borderRadius: 12,
    marginTop: 10,
    gap: 8,
  },
  saveButtonText: {
    color: "white",
    fontWeight: "bold",
    fontSize: 16,
  },
});
