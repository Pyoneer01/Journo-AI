from pydantic import BaseModel
from backend.service.sentiment_analysis import analyze_text_sentiment
from fastapi import APIRouter

router = APIRouter(prefix="/api/v1/sentiment", tags=["sentiment"])


class SentimentRequest(BaseModel):
    text: str


@router.get("/health")
def health_check() -> dict[str, str]:
    return {"status": "ok"}


@router.post("/sentiment")
def analyze_sentiment(payload: SentimentRequest) -> dict[str, str | float]:
    print("Received text for sentiment analysis:", payload.text)
    return analyze_text_sentiment(payload.text)
