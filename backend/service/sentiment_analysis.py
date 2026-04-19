from typing import Final
from transformers import pipeline
from models.text_sentiment import EmotionResponse, MoodType


POSITIVE_KEYWORDS: Final[set[str]] = {"good", "great", "excellent", "happy", "love"}
NEGATIVE_KEYWORDS: Final[set[str]] = {"bad", "terrible", "sad", "hate", "awful"}

classifier = pipeline("text-classification", model='monologg/bert-base-cased-goemotions-original', return_all_scores=True)

suggestions = {
        "admiration": ("Name what you admire and consider sharing it with the person or source.", MoodType.POSITIVE),
        "amusement": ("Enjoy the moment and let yourself smile or laugh.", MoodType.POSITIVE),
        "anger": ("Pause, breathe, and release tension before responding.", MoodType.NEGATIVE),
        "annoyance": ("Give yourself a short break and return with a calmer mind.", MoodType.NEGATIVE),
        "approval": ("Acknowledge the positive and reinforce what worked well.", MoodType.POSITIVE),
        "caring": ("Do one small kind action or send a supportive note.", MoodType.POSITIVE),
        "confusion": ("Slow down and write one clear question to clarify.", MoodType.NEUTRAL),
        "curiosity": ("Follow it with a quick search or ask a thoughtful question.", MoodType.POSITIVE),
        "desire": ("Define the next small step toward what you want.", MoodType.POSITIVE),
        "disappointment": ("Be gentle with yourself and reset expectations for now.", MoodType.NEGATIVE),
        "disapproval": ("Pause and reflect before expressing concerns constructively.", MoodType.NEGATIVE),
        "disgust": ("Create distance from the trigger and refocus on something grounding.", MoodType.NEGATIVE),
        "embarrassment": ("Remember mistakes are human; reframe it as a learning moment.", MoodType.NEGATIVE),
        "excitement": ("Channel the energy into a concrete plan or next step.", MoodType.POSITIVE),
        "fear": ("Use slow breathing and grounding to steady yourself.", MoodType.NEGATIVE),
        "gratitude": ("Write down one thing you are grateful for or say thank you.", MoodType.POSITIVE),
        "grief": ("Allow the feeling and reach out to someone you trust if needed.", MoodType.NEGATIVE),
        "joy": ("Savor it and capture the moment in words or photos.", MoodType.POSITIVE),
        "love": ("Express it with a message or small caring gesture.", MoodType.POSITIVE),
        "nervousness": ("Focus on your breath and prepare one simple action.", MoodType.NEGATIVE),
        "optimism": ("Turn the hope into a realistic plan with small milestones.", MoodType.POSITIVE),
        "pride": ("Acknowledge your effort and share the win if you want.", MoodType.POSITIVE),
        "realization": ("Note the insight and consider how it changes your next step.", MoodType.POSITIVE),
        "relief": ("Let the tension go and give yourself a quiet moment.", MoodType.POSITIVE),
        "remorse": ("Consider a sincere apology or a way to make amends.", MoodType.NEGATIVE),
        "sadness": ("Take a short walk or slow moment of care for yourself.", MoodType.NEGATIVE),
        "surprise": ("Pause to process what happened before reacting.", MoodType.NEUTRAL),
        "neutral": ("Take a brief check-in and notice how you feel.", MoodType.NEUTRAL)
    }


def get_suggestion(emotion: str) -> str:
    
    return suggestions.get(emotion.lower(), ("Take a brief check-in and notice how you feel.", MoodType.NEUTRAL))[0]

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
        return EmotionResponse(
            label="neutral",
            score=0.0,
            suggestion=get_suggestion("neutral"),
            label_type=MoodType.NEUTRAL
        )
    return EmotionResponse(
        label=res['label'],
        score=round(float(res['score']), 2),
        suggestion=get_suggestion(res['label']),
        label_type=suggestions.get(res['label'], ("", MoodType.NEUTRAL))[1]
    )


