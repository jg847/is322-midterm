import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

const sessionState = vi.hoisted(() => ({
  role: "owner_admin" as "public" | "owner_admin",
}));

const updateSiteContentStoreMock = vi.hoisted(() => vi.fn());

vi.mock("@/core/auth/infrastructure/file-auth-repository", () => ({
  getAuthRepository: vi.fn(() => ({})),
}));

vi.mock("@/core/auth/infrastructure/cookie-current-session", () => ({
  CookieCurrentSessionProvider: vi.fn().mockImplementation(() => ({
    getCurrentSession: vi.fn(async () => ({
      role: sessionState.role,
      isAuthenticated: sessionState.role === "owner_admin",
      userId: sessionState.role === "owner_admin" ? "owner-1" : null,
    })),
  })),
}));

vi.mock("@/core/publishing/infrastructure/file-site-content-store", () => ({
  updateSiteContentStore: updateSiteContentStoreMock,
}));

describe("admin homepage content route", () => {
  beforeEach(() => {
    sessionState.role = "owner_admin";
    updateSiteContentStoreMock.mockReset();
  });

  it("rejects non-owner requests", async () => {
    sessionState.role = "public";

    const { POST } = await import("@/app/api/admin/site-content/homepage/route");
    const request = new NextRequest("http://localhost/api/admin/site-content/homepage", {
      method: "POST",
      body: JSON.stringify({ homepageContent: {} }),
      headers: {
        "Content-Type": "application/json",
      },
    });

    const response = await POST(request);

    expect(response.status).toBe(403);
    await expect(response.json()).resolves.toEqual({ error: "Owner/admin access required." });
  });

  it("stores sanitized homepage content for owner admins", async () => {
    updateSiteContentStoreMock.mockImplementation(async (updater: (current: Record<string, unknown>) => Record<string, unknown>) => updater({}));

    const { POST } = await import("@/app/api/admin/site-content/homepage/route");
    const request = new NextRequest("http://localhost/api/admin/site-content/homepage", {
      method: "POST",
      body: JSON.stringify({
        homepageContent: {
          introKicker: " Launch now ",
          introTitleWithHistory: "Pick up the last thread.",
          introTitleWithoutHistory: "Start with a concrete scenario.",
          anonymousNoteKicker: "No account needed",
          anonymousNoteTitle: "Try the chat before you commit.",
          anonymousNoteCtaLabel: "Sign in later",
          composerTitle: "Start rough",
          composerSubtitle: "Describe the problem first.",
          composerPlaceholder: "We need help deciding what to do next.",
          quickPrompts: ["Prompt one", "Prompt two"],
          promptCards: [
            { id: "popular_start", label: "Start", title: "Decide what to build", body: "Describe the business problem.", prompt: "What services do you offer?" },
            { id: "team_enablement", label: "Enable", title: "Train the team", body: "Explain the capability gap.", prompt: "We need team training on product thinking. Can you help?" },
            { id: "project_scoping", label: "Scope", title: "Scope the work", body: "Lay out urgency and constraints.", prompt: "Which service fits a company that needs strategic advice?" },
          ],
        },
      }),
      headers: {
        "Content-Type": "application/json",
      },
    });

    const response = await POST(request);
    const payload = await response.json();

    expect(response.status).toBe(200);
    expect(updateSiteContentStoreMock).toHaveBeenCalledTimes(1);
    expect(payload.homepageContent).toMatchObject({
      introKicker: "Launch now",
      composerTitle: "Start rough",
      quickPrompts: ["Prompt one", "Prompt two"],
    });
  });
});