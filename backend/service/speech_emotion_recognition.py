from transformers import pipeline


from transformers import pipeline
import torch
import subprocess
import tempfile
import os

# Load the classifier once at the global level
# device=0 uses GPU if available
device = 0 if torch.cuda.is_available() else -1
emotion_classifier = pipeline(
    "audio-classification", 
    model="superb/wav2vec2-base-superb-er",
    device=device
)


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
    

def convert_audio_to_wav(audio_bytes, extension=".m4a"):

    input_path = None
    web_path = None

    try:
    # create temp webm file
        with tempfile.NamedTemporaryFile(delete=False, suffix=extension) as input_file:
            input_file.write(audio_bytes)
            input_path = input_file.name


        wav_path = input_path.replace(extension, ".wav")

        result = subprocess.run([
            "ffmpeg",
            "-y",
            "-i",
            input_path,
            "-ar",
            "16000",
            "-ac",
            "1",
            "-f","wav",
            "-acodec", "pcm_s16le",
            wav_path
        ], check=True, capture_output=True)

        print("Subprocess output is ", result.stdout)
        print("Subprocess error is ", result.stderr)

        return wav_path
    
    except subprocess.CalledProcessError as e:
        print("❌ FFmpeg FAILED")
        print("STDOUT:\n", e.stdout)
        print("STDERR:\n", e.stderr)
        raise RuntimeError("Audio conversion failed")

    except Exception as e:
        print("❌ Unexpected error:", str(e))
        raise

    finally:
        # 6. Cleanup input file (VERY important for server)
        if input_path and os.path.exists(input_path):
            os.remove(input_path)


def predict_emotion(audio_bytes, extension=".m4a"):
    # 1. Convert to a standard wav file (your existing function)
    wav_file_path = convert_audio_to_wav(audio_bytes, extension)
    
    try:
        # 2. Classifier handles loading, resampling, and inference
        results = emotion_classifier(wav_file_path)
        
        # results looks like: [{'label': 'hap', 'score': 0.98}, ...]
        top_prediction = results[0]['label']
        
        output_map = {
            "neu": "neutral", 
            "hap": "happy", 
            "ang": "angry", 
            "sad": "sad"
        } 
        
        return output_map.get(top_prediction, "neutral")

    finally:
        # 3. CRITICAL: Cleanup the wav file too! 
        # Your current code forgets to delete the wav_path
        if os.path.exists(wav_file_path):
            os.remove(wav_file_path)