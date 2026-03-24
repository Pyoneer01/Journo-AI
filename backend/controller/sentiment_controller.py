from pydantic import BaseModel
from backend.service.sentiment_analysis import analyze_text_sentiment, analyze_text_sentiment_complex, get_suggestion
from backend.service.speech_emotion_recognition import predict_emotion
from backend.models.text_sentiment import EmotionResponse
from fastapi import APIRouter, File, UploadFile
from fastapi.concurrency import run_in_threadpool

router = APIRouter(prefix="/api/v1", tags=["sentiment"])


class SentimentRequest(BaseModel):
    text: str
    

@router.get("/health")
def health_check() -> dict[str, str]:
    return {"status": "ok"}


@router.post("/sentiment")
def analyze_sentiment(payload: SentimentRequest) -> EmotionResponse:
    print("Received text for sentiment analysis:", payload.text)
    if(not payload.text.strip()):
        return EmotionResponse(label="neutral", score=0.0, suggestion=get_suggestion("neutral"))
    return analyze_text_sentiment_complex(payload.text)


@router.post("/audio/emotion")
async def analyze_audio(file: UploadFile = File(...)):
    audio_bytes = await file.read()

    filename = file.filename or "audio.m4a"
    extension = "." + filename.split(".")[-1]

    print("Received file:", file.filename)
    print("Extension:", extension)

    emotion = await run_in_threadpool(predict_emotion, audio_bytes, extension)

    return {"emotion": emotion}
