import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

type SessionRole = "public" | "owner_admin";

const sessionState = vi.hoisted(() => ({
  role: "owner_admin" as SessionRole,
  userId: "owner-1",
}));
const transcribeAudioWithWhisperMock = vi.hoisted(() => vi.fn());
const publishVoiceUpdateMock = vi.hoisted(() => vi.fn());

vi.mock("@/core/auth/infrastructure/file-auth-repository", () => ({
  getAuthRepository: vi.fn(() => ({})),
}));

vi.mock("@/core/auth/infrastructure/cookie-current-session", () => ({
  CookieCurrentSessionProvider: vi.fn().mockImplementation(() => ({
    getCurrentSession: vi.fn(async () => ({
      role: sessionState.role,
      isAuthenticated: sessionState.role === "owner_admin",
      userId: sessionState.userId,
    })),
  })),
}));

vi.mock("@/core/audio/infrastructure/openai-whisper", () => ({
  transcribeAudioWithWhisper: transcribeAudioWithWhisperMock,
}));

vi.mock("@/core/publishing/application/use-cases/publish-voice-update", () => ({
  publishVoiceUpdate: publishVoiceUpdateMock,
}));

describe("admin voice publishing route", () => {
  beforeEach(() => {
    sessionState.role = "owner_admin";
    sessionState.userId = "owner-1";
    transcribeAudioWithWhisperMock.mockReset();
    publishVoiceUpdateMock.mockReset();
  });

  it("rejects non-owner requests", async () => {
    sessionState.role = "public";

    const formData = new FormData();
    formData.append("audio", new File(["voice"], "voice.webm", { type: "audio/webm" }));

    const { POST } = await import("@/app/api/admin/publishing/voice/route");
    const response = await POST(new NextRequest("http://localhost/api/admin/publishing/voice", { method: "POST", body: formData }));

    expect(response.status).toBe(403);
    await expect(response.json()).resolves.toEqual({ error: "Owner/admin access required." });
  });

  it("transcribes and publishes voice updates for owner admins", async () => {
    transcribeAudioWithWhisperMock.mockResolvedValue({ transcript: "Update about summary to hello from voice.", model: "whisper-1" });
    publishVoiceUpdateMock.mockResolvedValue({
      publishJob: {
        publishJobId: "publish-1",
        actorUserId: "owner-1",
        contentType: "about",
        actionSummary: "Updated the public about summary.",
        transcript: "Update about summary to hello from voice.",
        status: "published",
        sourceAudioPath: ".data/publishing-audio/publish-1.webm",
        sourceAudioMimeType: "audio/webm",
        sourceAudioBytes: 5,
        createdAt: "2026-03-13T10:00:00.000Z",
        publishedAt: "2026-03-13T10:00:00.000Z",
        errorMessage: null,
      },
    });

    const formData = new FormData();
    formData.append("audio", new File(["voice"], "voice.webm", { type: "audio/webm" }));

    const { POST } = await import("@/app/api/admin/publishing/voice/route");
    const response = await POST(new NextRequest("http://localhost/api/admin/publishing/voice", { method: "POST", body: formData }));
    const payload = await response.json();

    expect(response.status).toBe(200);
    expect(transcribeAudioWithWhisperMock).toHaveBeenCalledTimes(1);
    expect(publishVoiceUpdateMock).toHaveBeenCalledWith(
      expect.objectContaining({
        actorUserId: "owner-1",
        transcript: "Update about summary to hello from voice.",
        audioMimeType: "audio/webm",
        audioExtension: "webm",
      }),
    );
    expect(payload.publishJob.actionSummary).toBe("Updated the public about summary.");
    expect(payload.transcript).toBe("Update about summary to hello from voice.");
  });
});