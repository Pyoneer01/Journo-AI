export async function sendAudioForEmotion(audioBlob: Blob) {
  const formData = new FormData();
  formData.append("file", audioBlob, "audio.webm");

  const response = await fetch("http://localhost:8000/api/v1/audio/emotion", {
    method: "POST",
    body: formData
  });

  return await response.json();
}