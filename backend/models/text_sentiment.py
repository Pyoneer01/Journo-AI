from pydantic import BaseModel
from enum import Enum

class MoodType(str, Enum):
    POSITIVE = "positive"
    NEGATIVE = "negative"
    NEUTRAL = "neutral"

class EmotionResponse(BaseModel):
    label: str
    score: float
    suggestion: str
    label_type: MoodType | None = None