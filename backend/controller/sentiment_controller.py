from pydantic import BaseModel
from backend.service.sentiment_analysis import analyze_text_sentiment, analyze_text_sentiment_complex
from backend.service.speech_emotion_recognition import predict_emotion
from fastapi import APIRouter, File, UploadFile
from fastapi.concurrency import run_in_threadpool

router = APIRouter(prefix="/api/v1", tags=["sentiment"])


class SentimentRequest(BaseModel):
    text: str
    

@router.get("/health")
def health_check() -> dict[str, str]:
    return {"status": "ok"}


@router.post("/sentiment")
def analyze_sentiment(payload: SentimentRequest) -> dict[str, str | float]:
    print("Received text for sentiment analysis:", payload.text)
    if(not payload.text.strip()):
        return {"label": "neutral", "score": 0.0}
    return analyze_text_sentiment_complex(payload.text)


@router.post("/audio/emotion")
async def analyze_audio(file: UploadFile = File(...)):
    audio_bytes = await file.read()

    emotion = await run_in_threadpool(predict_emotion, audio_bytes)

    return {"emotion": emotion}
