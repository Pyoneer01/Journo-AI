import React, { useRef, useState } from "react";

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
    <div style={{ padding: "20px" }}>
      <h2>Speech Emotion Detector</h2>

      {!recording ? (
        <button onClick={startRecording}>Start Recording</button>
      ) : (
        <button onClick={stopRecording}>Stop Recording</button>
      )}

      {emotion && (
        <div style={{ marginTop: "20px" }}>
          <strong>Detected Emotion:</strong> {emotion}
        </div>
      )}
    </div>
  );
};

export default EmotionRecorder;