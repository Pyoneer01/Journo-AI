from transformers import pipeline

from transformers import AutoFeatureExtractor, AutoModelForAudioClassification
import torch
import librosa
import subprocess
import tempfile

model_name = "superb/wav2vec2-base-superb-er"

extractor = AutoFeatureExtractor.from_pretrained(model_name)
model = AutoModelForAudioClassification.from_pretrained(model_name)

labels = model.config.id2label


# def convert_webm_to_wav(webm_bytes):

#     with tempfile.NamedTemporaryFile(suffix=".webm") as webm_file:
#         webm_file.write(webm_bytes)
#         webm_file.flush()

#         wav_file = webm_file.name.replace(".webm", ".wav")

#         result = subprocess.run([
#             "ffmpeg",
#             "-i", webm_file.name,
#             "-ar", "16000",
#             "-ac", "1",
#             wav_file
#         ],
#         capture_output=True,
#         text=True)

#         print("Subprocess output is ", result.stdout)
#         print("Subprocess error is ", result.stderr)

#         return wav_file
    

def convert_webm_to_wav(audio_bytes):

    # create temp webm file
    with tempfile.NamedTemporaryFile(delete=False, suffix=".webm") as webm_file:
        webm_file.write(audio_bytes)
        webm_path = webm_file.name

    wav_path = webm_path.replace(".webm", ".wav")

    result = subprocess.run([
        "ffmpeg",
        "-y",
        "-i",
        webm_path,
        "-ar",
        "16000",
        "-ac",
        "1",
        wav_path
    ], check=True, capture_output=True)

    # print("Subprocess output is ", result.stdout)
    # print("Subprocess error is ", result.stderr)

    return wav_path

def predict_emotion(audio_bytes):

    wav_file = convert_webm_to_wav(audio_bytes)

    audio, sr = librosa.load(wav_file, sr=16000)

    inputs = extractor(audio, sampling_rate=sr, return_tensors="pt")

    with torch.no_grad():
        logits = model(**inputs).logits

    predicted = torch.argmax(logits).item()

    model_output = labels[predicted]

    output_map = {"neu": "neutral", "hap": "happy", "ang": "angry", "sad":"sad"} 

    return output_map.get(model_output, "neutral")