from fastapi import FastAPI
from pydantic import BaseModel
from fastapi.middleware.cors import CORSMiddleware
from backend.service.sentimentAnalysis import analyze_text_sentiment

app = FastAPI(title="Journo AI Sentiment Analysis API")

origins = [
    "http://localhost:8081",
    "http://127.0.0.1:8081",
    "*"
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class SentimentRequest(BaseModel):
    text: str


@app.get("/health")
def health_check() -> dict[str, str]:
    return {"status": "ok"}


@app.post("/sentiment")
def analyze_sentiment(payload: SentimentRequest) -> dict[str, str | float]:
    return analyze_text_sentiment(payload.text)
