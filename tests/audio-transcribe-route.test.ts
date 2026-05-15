import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

const transcribeAudioWithWhisperMock = vi.hoisted(() => vi.fn());

vi.mock("@/core/audio/infrastructure/openai-whisper", () => ({
  transcribeAudioWithWhisper: transcribeAudioWithWhisperMock,
}));

describe("audio transcription route", () => {
  beforeEach(() => {
    transcribeAudioWithWhisperMock.mockReset();
  });

  it("rejects requests without an audio file", async () => {
    const formData = new FormData();
    const { POST } = await import("@/app/api/audio/transcribe/route");
    const response = await POST(new NextRequest("http://localhost/api/audio/transcribe", { method: "POST", body: formData }));

    expect(response.status).toBe(400);
    await expect(response.json()).resolves.toEqual({ error: "audio must be a non-empty file." });
  });

  it("returns a cleaned transcript when audio is provided", async () => {
    transcribeAudioWithWhisperMock.mockResolvedValue({ transcript: "Update about summary to hello world.", model: "whisper-1" });

    const formData = new FormData();
    formData.append("audio", new File(["voice"], "voice.webm", { type: "audio/webm" }));

    const { POST } = await import("@/app/api/audio/transcribe/route");
    const response = await POST(new NextRequest("http://localhost/api/audio/transcribe", { method: "POST", body: formData }));

    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toEqual({
      transcript: "Update about summary to hello world.",
      model: "whisper-1",
    });
  });
});