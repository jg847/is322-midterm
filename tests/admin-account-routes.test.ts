import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

type SessionRole = "public" | "owner_admin";

const sessionState = vi.hoisted(() => ({
  role: "owner_admin" as SessionRole,
  userId: "owner-1",
}));
const exportAccountDataMock = vi.hoisted(() => vi.fn());
const deleteAccountDataMock = vi.hoisted(() => vi.fn());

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

vi.mock("@/core/auth/application/use-cases/export-account-data", () => ({
  exportAccountData: exportAccountDataMock,
}));

vi.mock("@/core/auth/application/use-cases/delete-account-data", () => ({
  deleteAccountData: deleteAccountDataMock,
}));

vi.mock("@/core/conversations/infrastructure/file-conversation-repository", () => ({
  getConversationRepository: vi.fn(() => ({})),
}));

vi.mock("@/core/leads/infrastructure/file-lead-repository", () => ({
  getLeadRepository: vi.fn(() => ({})),
}));

vi.mock("@/core/booking/infrastructure/file-booking-intake-repository", () => ({
  getBookingIntakeRepository: vi.fn(() => ({})),
}));

vi.mock("@/core/follow-up/infrastructure/file-follow-up-repository", () => ({
  getFollowUpRepository: vi.fn(() => ({})),
}));

describe("admin account routes", () => {
  beforeEach(() => {
    sessionState.role = "owner_admin";
    sessionState.userId = "owner-1";
    exportAccountDataMock.mockReset();
    deleteAccountDataMock.mockReset();
  });

  it("rejects export when the requester is not owner admin", async () => {
    sessionState.role = "public";

    const { GET } = await import("@/app/api/admin/accounts/[userId]/export/route");
    const response = await GET(new NextRequest("http://localhost/api/admin/accounts/user-1/export"), {
      params: Promise.resolve({ userId: "user-1" }),
    });

    expect(response.status).toBe(403);
    await expect(response.json()).resolves.toEqual({ error: "Owner/admin access required." });
  });

  it("exports the requested account for owner admin users", async () => {
    exportAccountDataMock.mockResolvedValue({
      exportedAt: "2026-03-13T10:00:00.000Z",
      user: {
        userId: "user-1",
        email: "user@example.com",
        role: "user",
        createdAt: "2026-03-13T09:00:00.000Z",
        updatedAt: "2026-03-13T10:00:00.000Z",
      },
      conversations: [],
      leads: [],
      bookingIntakes: [],
      followUps: [],
      summary: {
        conversations: 0,
        leads: 0,
        bookingIntakes: 0,
        followUps: 0,
      },
    });

    const { GET } = await import("@/app/api/admin/accounts/[userId]/export/route");
    const response = await GET(new NextRequest("http://localhost/api/admin/accounts/user-1/export"), {
      params: Promise.resolve({ userId: "user-1" }),
    });
    const payload = await response.json();

    expect(response.status).toBe(200);
    expect(exportAccountDataMock).toHaveBeenCalledWith("user-1", expect.any(Object));
    expect(payload.user).toMatchObject({
      userId: "user-1",
      email: "user@example.com",
    });
  });

  it("blocks owner admins from deleting themselves through the dashboard route", async () => {
    const { DELETE } = await import("@/app/api/admin/accounts/[userId]/route");
    const response = await DELETE(new NextRequest("http://localhost/api/admin/accounts/owner-1", { method: "DELETE" }), {
      params: Promise.resolve({ userId: "owner-1" }),
    });

    expect(response.status).toBe(400);
    await expect(response.json()).resolves.toEqual({
      error: "Owner/admin users cannot delete their own account from the dashboard.",
    });
  });

  it("deletes a non-owner account for owner admin users", async () => {
    deleteAccountDataMock.mockResolvedValue({
      deletedConversations: 2,
      deletedLeads: 1,
      deletedBookingIntakes: 1,
      deletedFollowUps: 1,
      deletedUserId: "user-1",
    });

    const { DELETE } = await import("@/app/api/admin/accounts/[userId]/route");
    const response = await DELETE(new NextRequest("http://localhost/api/admin/accounts/user-1", { method: "DELETE" }), {
      params: Promise.resolve({ userId: "user-1" }),
    });
    const payload = await response.json();

    expect(response.status).toBe(200);
    expect(deleteAccountDataMock).toHaveBeenCalledWith("user-1", expect.any(Object));
    expect(payload).toEqual({
      deleted: true,
      result: {
        deletedConversations: 2,
        deletedLeads: 1,
        deletedBookingIntakes: 1,
        deletedFollowUps: 1,
        deletedUserId: "user-1",
      },
    });
  });
});