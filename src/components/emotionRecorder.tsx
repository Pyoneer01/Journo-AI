import React, { useEffect, useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import {
  AudioModule,
  RecordingPresets,
  setAudioModeAsync,
  useAudioRecorder,
  useAudioRecorderState,
} from 'expo-audio';
import Animated, { FadeInDown, useSharedValue, withSpring, useAnimatedStyle } from 'react-native-reanimated';
import { Feather } from '@expo/vector-icons';
import { palette, radius, spacing, typography } from '@/theme/tokens';

const SENTIMENT_API_BASE_URL = process.env.EXPO_PUBLIC_SENTIMENT_API_URL ?? 'http://127.0.0.1:8000';
const SPEECH_EMOTION_ENDPOINT = '/api/v1/audio/emotion';

export default function EmotionRecorder() {
  const audioRecorder = useAudioRecorder(RecordingPresets.HIGH_QUALITY);
  const recorderState = useAudioRecorderState(audioRecorder);

  const [emotion, setEmotion] = useState('');
  const [suggestion, setSuggestion] = useState('');
  const [uploading, setUploading] = useState(false);

  const ringScale = useSharedValue(1);

  useEffect(() => {
    (async () => {
      const status = await AudioModule.requestRecordingPermissionsAsync();
      if (!status.granted) {
        return;
      }

      await setAudioModeAsync({
        allowsRecording: true,
        playsInSilentMode: true,
      });
    })();
  }, []);

  useEffect(() => {
    ringScale.value = withSpring(recorderState.isRecording ? 1.08 : 1, {
      damping: 12,
      stiffness: 160,
    });
  }, [recorderState.isRecording, ringScale]);

  const ringStyle = useAnimatedStyle(() => ({
    transform: [{ scale: ringScale.value }],
  }));

  const startRecording = async () => {
    try {
      await audioRecorder.prepareToRecordAsync();
      await audioRecorder.record();
      setEmotion('');
      setSuggestion('');
    } catch (error) {
      console.error('Start recording error:', error);
    }
  };

  const stopRecording = async () => {
    try {
      if (!recorderState.isRecording) {
        return;
      }

      await audioRecorder.stop();
      const uri = audioRecorder.uri;
      if (!uri) {
        return;
      }

      await uploadAudio(uri);
    } catch (error) {
      console.error('Stop recording error:', error);
    }
  };

  const uploadAudio = async (uri: string) => {
    try {
      setUploading(true);
      const normalizedUri = Platform.OS === 'android' ? uri : uri.replace('file://', '');

      const formData = new FormData();
      formData.append('file', {
        uri: normalizedUri,
        name: 'audio.m4a',
        type: 'audio/mp4',
      } as any);

      const response = await fetch(`${SENTIMENT_API_BASE_URL}${SPEECH_EMOTION_ENDPOINT}`, {
        method: 'POST',
        body: formData,
      });

      const data = await response.json();

      setEmotion(data.emotion ?? '');
      setSuggestion(data.suggestion ?? '');
    } catch (error) {
      console.error('Upload error:', error);
    } finally {
      setUploading(false);
    }
  };

  const isRecording = recorderState.isRecording;

  return (
    <View style={styles.wrapper}>
      <Text style={styles.title}>Capture emotion from voice</Text>

      <Animated.View style={[styles.ring, ringStyle]}>
        <Pressable
          style={({ pressed }) => [styles.button, isRecording && styles.buttonActive, pressed && styles.buttonPressed]}
          onPress={isRecording ? stopRecording : startRecording}
        >
          <Feather name={isRecording ? 'square' : 'mic'} size={26} color="#ffffff" />
          <Text style={styles.buttonLabel}>{isRecording ? 'Stop' : 'Record'}</Text>
        </Pressable>
      </Animated.View>

      {uploading ? <Text style={styles.processing}>Analyzing your voice tone...</Text> : null}

      {emotion ? (
        <Animated.View entering={FadeInDown.duration(340)} style={styles.resultCard}>
          <Text style={styles.resultTitle}>Detected Emotion</Text>
          <Text style={styles.resultEmotion}>{emotion}</Text>
          {suggestion ? <Text style={styles.resultSuggestion}>{suggestion}</Text> : null}
        </Animated.View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    alignItems: 'center',
    gap: spacing.sm,
    marginTop: spacing.xs,
  },
  title: {
    ...typography.body,
    fontWeight: '600',
    textAlign: 'center',
  },
  ring: {
    width: 220,
    height: 220,
    borderRadius: 110,
    backgroundColor: '#f3f0ea',
    borderWidth: 1,
    borderColor: '#e8dfd2',
    alignItems: 'center',
    justifyContent: 'center',
  },
  button: {
    width: 126,
    height: 126,
    borderRadius: 63,
    backgroundColor: palette.primary,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
  },
  buttonActive: {
    backgroundColor: '#b96767',
  },
  buttonPressed: {
    opacity: 0.88,
    transform: [{ scale: 0.98 }],
  },
  buttonLabel: {
    color: '#ffffff',
    fontWeight: '700',
    fontSize: 15,
  },
  processing: {
    ...typography.bodySmall,
    color: palette.textSoft,
  },
  resultCard: {
    width: '100%',
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: '#dae6e3',
    backgroundColor: '#f5fbf9',
    padding: spacing.md,
    gap: spacing.xs,
  },
  resultTitle: {
    ...typography.sectionLabel,
    color: '#4c7f77',
  },
  resultEmotion: {
    ...typography.h2,
    textTransform: 'capitalize',
  },
  resultSuggestion: {
    ...typography.bodySmall,
  },
});
