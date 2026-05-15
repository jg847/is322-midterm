type WhisperTranscriptionResult = {
  transcript: string;
  model: string;
};

function readRequiredEnv(name: string): string | null {
  const value = process.env[name]?.trim();
  return value ? value : null;
}

export function cleanTranscriptText(value: string): string {
  const squashed = value.replace(/\s+/g, " ").replace(/\s+([,.;!?])/g, "$1").trim();

  if (!squashed) {
    return "";
  }

  return squashed.charAt(0).toUpperCase() + squashed.slice(1);
}

export async function transcribeAudioWithWhisper(file: File): Promise<WhisperTranscriptionResult> {
  const apiKey = readRequiredEnv("OPENAI_API_KEY");

  if (!apiKey) {
    throw new Error("OPENAI_API_KEY is required for Whisper transcription.");
  }

  const model = readRequiredEnv("OPENAI_WHISPER_MODEL") ?? "whisper-1";
  const body = new FormData();
  body.append("file", file, file.name || "recording.webm");
  body.append("model", model);
  body.append("temperature", "0");
  body.append("response_format", "json");
  body.append("prompt", "Transcribe spoken instructions clearly with clean punctuation for a chatbot and website publisher.");

  const response = await fetch("https://api.openai.com/v1/audio/transcriptions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
    },
    body,
  });

  const payload = (await response.json()) as { text?: string; error?: { message?: string } };

  if (!response.ok || typeof payload.text !== "string") {
    throw new Error(payload.error?.message ?? "Whisper transcription failed.");
  }

  return {
    transcript: cleanTranscriptText(payload.text),
    model,
  };
}