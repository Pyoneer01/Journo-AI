import React, { useRef, useState } from "react";
import {Text} from "react-native";

const SENTIMENT_API_BASE_URL =
  process.env.EXPO_PUBLIC_SENTIMENT_API_URL ?? "http://127.0.0.1:8000";

const SPEECH_EMOTION_ENDPOINT = "/api/v1/audio/emotion";

export const EmotionRecorder: React.FC = () => {
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  const [recording, setRecording] = useState(false);
  const [emotion, setEmotion] = useState<string | null>(null);

  const startRecording = async () => {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });

    const mediaRecorder = new MediaRecorder(stream, {
      mimeType: "audio/webm"
    });

    mediaRecorderRef.current = mediaRecorder;

    mediaRecorder.ondataavailable = (event) => {
      if (event.data.size > 0) {
        chunksRef.current.push(event.data);
      }
    };

    mediaRecorder.start();
    setRecording(true);
  };

  const stopRecording = async () => {
    if (!mediaRecorderRef.current) return;

    mediaRecorderRef.current.stop();

    mediaRecorderRef.current.onstop = async () => {
      const blob = new Blob(chunksRef.current, { type: "audio/webm" });
      chunksRef.current = [];

      const formData = new FormData();
      formData.append("file", blob, "audio.webm");

      const response = await fetch(
        `${SENTIMENT_API_BASE_URL.replace(/\/$/, "")}${SPEECH_EMOTION_ENDPOINT}`,
        {
          method: "POST",
          body: formData
        }
      );

      const result = await response.json();
      setEmotion(result.emotion);
    };

    setRecording(false);
  };

  return (
    <div style={styles.wrapper}>
      <Text style={{ fontSize: 24, fontWeight: 'bold' }}>
        Capture your emotions through voice
      </Text>
      <div style={styles.circle}>
        {!recording ? (
          <button onClick={startRecording} style={styles.micButton}>
            <svg
              width="48"
              height="48"
              viewBox="0 0 1920 1920"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
            >
              <path
                d="M425.818 709.983V943.41c0 293.551 238.946 532.497 532.497 532.497 293.55 0 532.496-238.946 532.496-532.497V709.983h96.818V943.41c0 330.707-256.438 602.668-580.9 627.471l-.006 252.301h242.044V1920H667.862v-96.818h242.043l-.004-252.3C585.438 1546.077 329 1274.116 329 943.41V709.983h96.818ZM958.315 0c240.204 0 435.679 195.475 435.679 435.68v484.087c0 240.205-195.475 435.68-435.68 435.68-240.204 0-435.679-195.475-435.679-435.68V435.68C522.635 195.475 718.11 0 958.315 0Z"
                fill="currentColor"
                fillRule="evenodd"
              />
            </svg>
            <span style={styles.buttonLabel}>start</span>
          </button>
        ) : (
          <button onClick={stopRecording} style={styles.micButton}>
            <svg
              width="48"
              height="48"
              viewBox="0 0 1920 1920"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
            >
              <path
                d="M425.818 709.983V943.41c0 293.551 238.946 532.497 532.497 532.497 293.55 0 532.496-238.946 532.496-532.497V709.983h96.818V943.41c0 330.707-256.438 602.668-580.9 627.471l-.006 252.301h242.044V1920H667.862v-96.818h242.043l-.004-252.3C585.438 1546.077 329 1274.116 329 943.41V709.983h96.818ZM958.315 0c240.204 0 435.679 195.475 435.679 435.68v484.087c0 240.205-195.475 435.68-435.68 435.68-240.204 0-435.679-195.475-435.679-435.68V435.68C522.635 195.475 718.11 0 958.315 0Z"
                fill="currentColor"
                fillRule="evenodd"
              />
            </svg>
            <span style={styles.buttonLabel}>stop</span>
          </button>
        )}
      </div>
      <Text >
        {emotion && (
          <div style={styles.emotion}>
            <strong>Based on the audio recording, you seem:</strong> {emotion}
          </div>
        )}
      </Text>
    </div>
  );
};

const styles: Record<string, React.CSSProperties> = {
  wrapper: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: "16px",
    padding: "20px"
  },
  circle: {
    width: "280px",
    height: "280px",
    borderRadius: "50%",
    background: "#f4f4f5",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    boxShadow: "0 12px 30px rgba(0, 0, 0, 0.12)"
  },
  micButton: {
    width: "160px",
    height: "160px",
    borderRadius: "50%",
    border: "none",
    background: "#111827",
    color: "#ffffff",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    gap: "10px",
    cursor: "pointer"
  },
  buttonLabel: {
    fontSize: "16px",
    textTransform: "lowercase",
    letterSpacing: "0.02em"
  },
  emotion: {
    marginTop: "8px",
    fontSize: "20px",
  }
};
