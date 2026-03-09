from typing import Final

POSITIVE_KEYWORDS: Final[set[str]] = {"good", "great", "excellent", "happy", "love"}
NEGATIVE_KEYWORDS: Final[set[str]] = {"bad", "terrible", "sad", "hate", "awful"}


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
