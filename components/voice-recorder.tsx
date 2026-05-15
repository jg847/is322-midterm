"use client";

import { useEffect, useRef, useState } from "react";

type VoiceRecorderProps = {
  mode: "chat" | "publish";
  disabled?: boolean;
  onTranscriptReady?: (transcript: string) => void;
  onPublishComplete?: () => void | Promise<void>;
};

type RecorderResult = {
  transcript: string;
  publishSummary?: string;
};

export function VoiceRecorder({
  mode,
  disabled = false,
  onTranscriptReady,
  onPublishComplete,
}: VoiceRecorderProps) {
  const [isRecording, setIsRecording] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<RecorderResult | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<BlobPart[]>([]);

  useEffect(() => {
    return () => {
      streamRef.current?.getTracks().forEach((track) => track.stop());
      mediaRecorderRef.current = null;
    };
  }, []);

  async function startRecording() {
    if (disabled || isUploading) {
      return;
    }

    if (typeof window === "undefined" || typeof window.MediaRecorder === "undefined") {
      setError("This browser does not support in-browser audio recording.");
      return;
    }

    try {
      setError(null);
      setResult(null);
      chunksRef.current = [];

      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);

      recorder.addEventListener("dataavailable", (event) => {
        if (event.data.size > 0) {
          chunksRef.current.push(event.data);
        }
      });

      recorder.addEventListener("stop", () => {
        void uploadRecording();
      });

      recorder.start();
      streamRef.current = stream;
      mediaRecorderRef.current = recorder;
      setIsRecording(true);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to access the microphone.");
    }
  }

  function stopRecording() {
    if (!mediaRecorderRef.current || !isRecording) {
      return;
    }

    mediaRecorderRef.current.stop();
    streamRef.current?.getTracks().forEach((track) => track.stop());
    setIsRecording(false);
  }

  async function uploadRecording() {
    const blob = new Blob(chunksRef.current, { type: "audio/webm" });

    if (blob.size === 0) {
      setError("No audio was captured.");
      return;
    }

    setIsUploading(true);
    setError(null);

    try {
      const formData = new FormData();
      formData.append("audio", new File([blob], `voice-note-${Date.now()}.webm`, { type: blob.type || "audio/webm" }));

      const response = await fetch(mode === "publish" ? "/api/admin/publishing/voice" : "/api/audio/transcribe", {
        method: "POST",
        body: formData,
      });

      const payload = (await response.json()) as {
        error?: string;
        transcript?: string;
        publishJob?: { actionSummary?: string };
      };

      if (!response.ok || typeof payload.transcript !== "string") {
        throw new Error(payload.error ?? "Unable to process the recording.");
      }

      setResult({
        transcript: payload.transcript,
        publishSummary: payload.publishJob?.actionSummary,
      });

      onTranscriptReady?.(payload.transcript);

      if (mode === "publish") {
        await onPublishComplete?.();
      }
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to process the recording.");
    } finally {
      setIsUploading(false);
      chunksRef.current = [];
    }
  }

  return (
    <div className={`voice-recorder ${mode}`}>
      <button
        type="button"
        className={`voice-recorder-button ${isRecording ? "recording" : ""}`}
        disabled={disabled || isUploading}
        onClick={isRecording ? stopRecording : () => void startRecording()}
      >
        {isRecording ? "Stop recording" : isUploading ? "Transcribing..." : mode === "publish" ? "Record site update" : "Use voice"}
      </button>
      <span className="voice-recorder-hint">
        {mode === "publish"
          ? "Speak one explicit update command. Successful recordings publish automatically after validation."
          : "Record a question, wait for transcription, then edit or send it."}
      </span>
      {error ? <div className="auth-error voice-recorder-feedback">{error}</div> : null}
      {result ? (
        <div className="voice-recorder-result">
          <strong>{mode === "publish" ? result.publishSummary ?? "Published voice update." : "Transcript ready"}</strong>
          <span>{result.transcript}</span>
        </div>
      ) : null}
    </div>
  );
}