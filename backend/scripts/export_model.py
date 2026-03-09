from optimum.onnxruntime import ORTModelForSequenceClassification
from transformers import AutoTokenizer

model_id = "j-hartmann/emotion-english-distilroberta-base"

model = ORTModelForSequenceClassification.from_pretrained(
    model_id,
    export=True
)

tokenizer = AutoTokenizer.from_pretrained(model_id)

model.save_pretrained("onnx_model")
tokenizer.save_pretrained("onnx_model")