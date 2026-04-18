import { EmotionResponse } from "../enums/moodTypes";
import {Platform} from "react-native";

// export type SentimentResponse = {
//   label: string;
//   score: number;
// };

const SENTIMENT_API_BASE_URL = Platform.OS === "web" || !process.env.EXPO_PUBLIC_SENTIMENT_API_URL_WEB ? "http://127.0.0.1:8000" : process.env.EXPO_PUBLIC_SENTIMENT_API_URL_WEB;

const SENTIMENT_ENDPOINT = "/api/v1/sentiment";

export const analyzeSentiment = async (
  text: string,
): Promise<EmotionResponse | null> => {
  try {
    const response = await fetch(
      `${SENTIMENT_API_BASE_URL.replace(/\/$/, "")}${SENTIMENT_ENDPOINT}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ text }),
      },
    );

    if (!response.ok) {
      console.error("Sentiment API error:", response.status);
      return null;
    }

    const data = (await response.json()) as EmotionResponse;

    if (!data?.label || typeof data.score !== "number") {
      console.error("Unexpected sentiment response shape:", data);
      return null;
    }

    return data;
  } catch (error) {
    console.error("Failed to analyze sentiment:", error);
    return null;
  }
};
