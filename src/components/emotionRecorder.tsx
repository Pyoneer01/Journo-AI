import React, { useEffect, useState } from "react";
import { Text, View, Pressable, Platform } from "react-native";
import {
  AudioModule,
  RecordingPresets,
  setAudioModeAsync,
  useAudioRecorder,
  useAudioRecorderState,
} from "expo-audio";
import { StyleSheet } from "react-native";


const SENTIMENT_API_BASE_URL =
  process.env.EXPO_PUBLIC_SENTIMENT_API_URL ?? "http://127.0.0.1:8000";

const SPEECH_EMOTION_ENDPOINT = "/api/v1/audio/emotion";

export default function AudioRecorder() {
  const audioRecorder = useAudioRecorder(RecordingPresets.HIGH_QUALITY);
  const recorderState = useAudioRecorderState(audioRecorder);

  const [emotion, setEmotion] = useState("");
  const [suggestion, setSuggestion] = useState("");

  useEffect(() => {
    (async () => {
      const status = await AudioModule.requestRecordingPermissionsAsync();
      if (!status.granted) {
        alert("Permission required!");
        return;
      }

      await setAudioModeAsync({
        allowsRecording: true,
        playsInSilentMode: true,
      });
    })();
  }, []);

  // 🎙️ Start Recording
  const startRecording = async () => {
    try {
      await audioRecorder.prepareToRecordAsync();
      audioRecorder.record();

      console.log("Recording started");
    } catch (err) {
      console.error("Start error:", err);
    }
  };

  // 🛑 Stop Recording + Upload
  const stopRecording = async () => {
    try {
      if (!recorderState.isRecording) return;

      await audioRecorder.stop();

      const uri = audioRecorder.uri ?? null;
      console.log("Recorded URI:", uri);

      if (!uri) return;

      await uploadAudio(uri);
    } catch (err) {
      console.error("Stop error:", err);
    }
  };

  // 🚀 Upload to backend
  const uploadAudio = async (uri: string) => {
    try {
      const normalizedUri =
        Platform.OS === "android" ? uri : uri.replace("file://", "");

      const formData = new FormData();

      formData.append("file", {
        uri: normalizedUri,
        name: "audio.m4a",
        type: "audio/mp4",
      } as any);

      console.log("Uploading:", normalizedUri);

      const response = await fetch(SENTIMENT_API_BASE_URL + SPEECH_EMOTION_ENDPOINT, {
        method: "POST",
        body: formData,
      });

      const data = await response.json();

      console.log("Response:", data);

      setEmotion(data.emotion);
      setSuggestion(data.suggestion);
    } catch (err) {
      console.error("Upload error:", err);
    }
  };

  return (
    <View style={styles.wrapper}>
      
      <Text style={styles.title}>
        Capture your emotions through voice
      </Text>

      <View style={styles.circle}>
        {!recorderState.isRecording ? (
          <Pressable style={styles.micButton} onPress={startRecording}>
            <Text style={styles.icon}>🎤</Text>
            <Text style={styles.buttonLabel}>start</Text>
          </Pressable>
        ) : (
          <Pressable style={styles.micButton} onPress={stopRecording}>
            <Text style={styles.icon}>⏹️</Text>
            <Text style={styles.buttonLabel}>stop</Text>
          </Pressable>
        )}
      </View>

      {emotion?.trim() !== "" && (
        <View style={styles.emotionContainer}>
          <Text style={styles.emotionText}>
            <Text style={{ fontWeight: "bold" }}>
              Based on the audio recording, you seem{" "}
            </Text>
            <Text > {emotion} </Text>
          </Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
   wrapper: {
    flex: 1,
    alignItems: "center",
    padding: 20,
  },

  title: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 20,
  },

  circle: {
    width: 280,
    height: 280,
    borderRadius: 140,
    backgroundColor: "#f4f4f5",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 20,

    // Shadow (RN way)
    elevation: 5, // Android
  },

  micButton: {
    width: 160,
    height: 160,
    borderRadius: 80,
    backgroundColor: "#111827",
    alignItems: "center",
    justifyContent: "center",
  },

  buttonLabel: {
    fontSize: 16,
    color: "#fff",
  },

  icon: {
    fontSize: 32,
    color: "#fff",
    marginBottom: 8,
  },

  emotionContainer: {
    marginTop: 10,
    paddingHorizontal: 20,
  },

  emotionText: {
    fontSize: 18,
    textAlign: "center",
  },
});
