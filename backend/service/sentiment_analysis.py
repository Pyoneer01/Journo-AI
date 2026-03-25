from typing import Final
from transformers import pipeline
from backend.models.text_sentiment import EmotionResponse


POSITIVE_KEYWORDS: Final[set[str]] = {"good", "great", "excellent", "happy", "love"}
NEGATIVE_KEYWORDS: Final[set[str]] = {"bad", "terrible", "sad", "hate", "awful"}

classifier = pipeline("text-classification", model='bhadresh-savani/distilbert-base-uncased-emotion', return_all_scores=True)



def get_suggestion(emotion: str) -> str:
    suggestions = {
        "sadness": "Take a short walk or step outside for fresh air 🌿",
        "joy": "Capture this moment, write it down or share it with someone 😊",
        "fear": "Pause and take slow, deep breaths to ground yourself 🧘",
        "anger": "Step away for a moment and release tension through movement or exercise 💪",
        "love": "Express it,reach out or do something kind for someone ❤️",
        "surprise": "Take a moment to process and reflect on what just happened 🤔",
        "neutral" : "Take a moment to check in with yourself 💙"
    }

    return suggestions.get(emotion.lower(), "Take a moment to check in with yourself 💙")

def analyze_text_sentiment(text: str) -> dict[str, str | float]:
    score = 0
    for token in text.lower().split():
        if token in POSITIVE_KEYWORDS:
            score += 1
        if token in NEGATIVE_KEYWORDS:
            score -= 1

    if score > 0:
        label = "positive"
    elif score < 0:
        label = "negative"
    else:
        label = "neutral"

    return {"label": label, "score": float(score)}

def analyze_text_sentiment_complex(text: str) -> EmotionResponse:
    
    prediction = classifier(text [:512]) 
    res = max(prediction[0], key=lambda x: x['score']) if prediction and len(prediction) > 0 else None # type: ignore
    print(prediction, res)
    if(res is None):
        EmotionResponse(
            label="neutral",
            score=0.0,
            suggestion=get_suggestion("neutral")
        )
    return EmotionResponse(
        label=res['label'],
        score=round(float(res['score']), 2),
        suggestion=get_suggestion(res['label'])
    )

