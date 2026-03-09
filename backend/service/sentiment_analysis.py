from typing import Final
from transformers import pipeline

POSITIVE_KEYWORDS: Final[set[str]] = {"good", "great", "excellent", "happy", "love"}
NEGATIVE_KEYWORDS: Final[set[str]] = {"bad", "terrible", "sad", "hate", "awful"}

classifier = pipeline("text-classification", model='bhadresh-savani/distilbert-base-uncased-emotion', return_all_scores=True)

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

def analyze_text_sentiment_complex(text: str) -> dict[str, str | float]:
    
    prediction = classifier(text [:512]) 
    res = max(prediction[0], key=lambda x: x['score']) if prediction and len(prediction) > 0 else None
    print(prediction, res)
    if(res is None):
        return {"label": "neutral", "score": 0.0}
    return {"label": res['label'], "score": round(float(res['score']), 2)}


