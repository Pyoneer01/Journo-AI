import { useLocalSearchParams } from "expo-router";
import React, { useEffect, useState } from "react";
import { Alert, Text, View } from "react-native";
import { getCommunityPulse } from "../../services/moodService";

export default function JournalScreen() {
  const [pulseCount, setPulseCount] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);

  const { initialText } = useLocalSearchParams<{ initialText?: string }>();

  const mood = Array.isArray(initialText)
    ? initialText[0]
    : initialText;

  useEffect(() => {
    if (mood) {
      fetchCommunityCount(mood);
    }
  }, [mood]);

  const fetchCommunityCount = async () => {
    if (initialText) {
      setLoading(true);
      const count = await getCommunityPulse(initialText);
      if (count !== null) {
        setPulseCount(count);
      }
      setLoading(false);
    }
  };

   useEffect(() => {
  if (pulseCount !== null && mood) {
    Alert.alert(
      "Mood Recorded!",
      `You and ${pulseCount - 1} others felt ${initialText} this month.`
    );
  }
}, [pulseCount]);

  return (
    <View style={{ padding: 20 }}>
      {/* <Button 
        title="I'm feeling Anxious" 
        onPress={() => handleMoodSubmit('Anxious')} 
        disabled={loading}
      /> */}

      {pulseCount !== null && (
        <Text>
          Community Pulse: {pulseCount} people are feeling similar vibes.
        </Text>
      )}
    </View>
  );
}
