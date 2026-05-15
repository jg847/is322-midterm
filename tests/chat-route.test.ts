import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

const sessionState = vi.hoisted(() => ({
  isAuthenticated: false,
  userId: null as string | null,
}));
const createChatCompletionMock = vi.hoisted(() => vi.fn());
const saveChatTurnMock = vi.hoisted(() => vi.fn());

vi.mock("@/core/auth/infrastructure/file-auth-repository", () => ({
  getAuthRepository: vi.fn(() => ({})),
}));

vi.mock("@/core/auth/infrastructure/cookie-current-session", () => ({
  CookieCurrentSessionProvider: vi.fn().mockImplementation(() => ({
    getCurrentSession: vi.fn(async () => ({
      role: sessionState.isAuthenticated ? "owner_admin" : "public",
      isAuthenticated: sessionState.isAuthenticated,
      userId: sessionState.userId,
    })),
  })),
}));

vi.mock("@/core/chat/application/use-cases/create-chat-completion", () => ({
  createChatCompletion: createChatCompletionMock,
}));

vi.mock("@/core/chat/infrastructure/anthropic-chat-model", () => ({
  createAnthropicChatModel: vi.fn(() => null),
}));

vi.mock("@/core/conversations/application/use-cases/save-chat-turn", () => ({
  saveChatTurn: saveChatTurnMock,
}));

vi.mock("@/core/conversations/infrastructure/file-conversation-repository", () => ({
  getConversationRepository: vi.fn(() => ({})),
}));

vi.mock("@/core/booking/infrastructure/file-booking-intake-repository", () => ({
  getBookingIntakeRepository: vi.fn(() => ({})),
}));

vi.mock("@/core/leads/infrastructure/file-lead-repository", () => ({
  getLeadRepository: vi.fn(() => ({})),
}));

vi.mock("@/core/follow-up/infrastructure/file-follow-up-repository", () => ({
  getFollowUpRepository: vi.fn(() => ({})),
}));

describe("chat route", () => {
  beforeEach(() => {
    sessionState.isAuthenticated = false;
    sessionState.userId = null;
    createChatCompletionMock.mockReset();
    saveChatTurnMock.mockReset();
  });

  it("accepts a null conversationId for public chat requests", async () => {
    createChatCompletionMock.mockResolvedValue({
      content: "It is currently 10:00 AM in America/New_York.",
      source: "deterministic",
    });

    const { POST } = await import("@/app/api/chat/route");
    const request = new NextRequest("http://localhost/api/chat", {
      method: "POST",
      body: JSON.stringify({
        message: "What time is it in America/New_York?",
        conversationId: null,
      }),
      headers: {
        "Content-Type": "application/json",
      },
    });

    const response = await POST(request);
    const payload = await response.json();

    expect(response.status).toBe(200);
    expect(createChatCompletionMock).toHaveBeenCalledWith(
      "What time is it in America/New_York?",
      expect.objectContaining({
        conversationHistory: [{ role: "user", content: "What time is it in America/New_York?" }],
      }),
    );
    expect(payload).toEqual({
      reply: "It is currently 10:00 AM in America/New_York.",
      source: "deterministic",
    });
  });

  it("normalizes a null conversationId before saving an authenticated chat turn", async () => {
    sessionState.isAuthenticated = true;
    sessionState.userId = "owner-1";
    saveChatTurnMock.mockResolvedValue({
      conversation: {
        conversationId: "conversation-1",
      },
      completion: {
        content: "Here is the answer.",
        source: "deterministic",
      },
    });

    const { POST } = await import("@/app/api/chat/route");
    const request = new NextRequest("http://localhost/api/chat", {
      method: "POST",
      body: JSON.stringify({
        message: "Hello",
        conversationId: null,
      }),
      headers: {
        "Content-Type": "application/json",
      },
    });

    const response = await POST(request);
    const payload = await response.json();

    expect(response.status).toBe(200);
    expect(saveChatTurnMock).toHaveBeenCalledWith("Hello", "owner-1", undefined, expect.any(Object));
    expect(payload).toEqual({
      conversationId: "conversation-1",
      reply: "Here is the answer.",
      source: "deterministic",
    });
  });
});