from typing import Final
from transformers import pipeline
from backend.models.text_sentiment import EmotionResponse


POSITIVE_KEYWORDS: Final[set[str]] = {"good", "great", "excellent", "happy", "love"}
NEGATIVE_KEYWORDS: Final[set[str]] = {"bad", "terrible", "sad", "hate", "awful"}

classifier = pipeline("text-classification", model='monologg/bert-base-cased-goemotions-original', return_all_scores=True)

suggestions = {
        "admiration": "Name what you admire and consider sharing it with the person or source.",
        "amusement": "Enjoy the moment and let yourself smile or laugh.",
        "anger": "Pause, breathe, and release tension before responding.",
        "annoyance": "Give yourself a short break and return with a calmer mind.",
        "approval": "Acknowledge the positive and reinforce what worked well.",
        "caring": "Do one small kind action or send a supportive note.",
        "confusion": "Slow down and write one clear question to clarify.",
        "curiosity": "Follow it with a quick search or ask a thoughtful question.",
        "desire": "Define the next small step toward what you want.",
        "disappointment": "Be gentle with yourself and reset expectations for now.",
        "disapproval": "Pause and reflect before expressing concerns constructively.",
        "disgust": "Create distance from the trigger and refocus on something grounding.",
        "embarrassment": "Remember mistakes are human; reframe it as a learning moment.",
        "excitement": "Channel the energy into a concrete plan or next step.",
        "fear": "Use slow breathing and grounding to steady yourself.",
        "gratitude": "Write down one thing you are grateful for or say thank you.",
        "grief": "Allow the feeling and reach out to someone you trust if needed.",
        "joy": "Savor it and capture the moment in words or photos.",
        "love": "Express it with a message or small caring gesture.",
        "nervousness": "Focus on your breath and prepare one simple action.",
        "optimism": "Turn the hope into a realistic plan with small milestones.",
        "pride": "Acknowledge your effort and share the win if you want.",
        "realization": "Note the insight and consider how it changes your next step.",
        "relief": "Let the tension go and give yourself a quiet moment.",
        "remorse": "Consider a sincere apology or a way to make amends.",
        "sadness": "Take a short walk or slow moment of care for yourself.",
        "surprise": "Pause to process what happened before reacting.",
        "neutral": "Take a brief check-in and notice how you feel."
    }


def get_suggestion(emotion: str) -> str:
    
    return suggestions.get(emotion.lower(), "Take a brief check-in and notice how you feel.")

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


