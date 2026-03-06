from fastapi import FastAPI
from pydantic import BaseModel


app = FastAPI(title="Journo AI Sentiment Analysis API")


class SentimentRequest(BaseModel):
    text: str


@app.get("/health")
def health_check() -> dict[str, str]:
    return {"status": "ok"}


@app.post("/sentiment")
def analyze_sentiment(payload: SentimentRequest) -> dict[str, str | float]:
    text = payload.text.lower()

    positive_keywords = {"good", "great", "excellent", "happy", "love"}
    negative_keywords = {"bad", "terrible", "sad", "hate", "awful"}

    score = 0
    for token in text.split():
        if token in positive_keywords:
            score += 1
        if token in negative_keywords:
            score -= 1

    if score > 0:
        label = "positive"
    elif score < 0:
        label = "negative"
    else:
        label = "neutral"

    return {"label": label, "score": float(score)}
