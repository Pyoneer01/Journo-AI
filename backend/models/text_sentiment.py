from pydantic import BaseModel

class EmotionResponse(BaseModel):
    label: str
    score: float
    suggestion: str