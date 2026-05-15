import { NextRequest } from "next/server";
import { describe, expect, it, vi } from "vitest";

import type { AuthRepository } from "@/core/auth/application/ports/auth-repository";
import type { BookingIntakeRepository } from "@/core/booking/application/ports/booking-intake-repository";
import { transitionBookingIntakeStatus, type BookingIntakeRecord } from "@/core/booking/domain/booking-intake";
import { submitBookingIntake } from "@/core/booking/application/use-cases/submit-booking-intake";
import { getAdminDashboardSummary } from "@/core/admin/application/use-cases/get-admin-dashboard-summary";
import type { AuthSessionRecord, AuthUser, VerificationChallengeRecord } from "@/core/auth/domain/auth-records";
import type { ConversationRepository } from "@/core/conversations/application/ports/conversation-repository";
import { createConversation } from "@/core/conversations/domain/conversation";
import type { FollowUpRepository } from "@/core/follow-up/application/ports/follow-up-repository";
import type { FollowUpRecord, FollowUpState } from "@/core/follow-up/domain/follow-up";
import type { LeadRepository } from "@/core/leads/application/ports/lead-repository";
import { transitionLeadStatus, type LeadQualificationRecord } from "@/core/leads/domain/lead";
import { submitLeadQualification } from "@/core/leads/application/use-cases/submit-lead-qualification";

type SessionRole = "public" | "owner_admin";

const sessionState = vi.hoisted(() => ({ role: "owner_admin" as SessionRole }));
const updateFollowUpStateMock = vi.hoisted(() => vi.fn());
const updateBookingIntakeStatusMock = vi.hoisted(() => vi.fn());
const updateLeadStatusMock = vi.hoisted(() => vi.fn());

vi.mock("@/core/auth/infrastructure/file-auth-repository", () => ({
  getAuthRepository: vi.fn(() => ({ })),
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

vi.mock("@/core/follow-up/infrastructure/file-follow-up-repository", () => ({
  getFollowUpRepository: vi.fn(() => ({ })),
}));

vi.mock("@/core/follow-up/application/use-cases/update-follow-up-state", () => ({
  updateFollowUpState: updateFollowUpStateMock,
}));

vi.mock("@/core/leads/infrastructure/file-lead-repository", () => ({
  getLeadRepository: vi.fn(() => ({})),
}));

vi.mock("@/core/leads/application/use-cases/update-lead-status", () => ({
  updateLeadStatus: updateLeadStatusMock,
}));

vi.mock("@/core/booking/infrastructure/file-booking-intake-repository", () => ({
  getBookingIntakeRepository: vi.fn(() => ({})),
}));

vi.mock("@/core/booking/application/use-cases/update-booking-intake-status", () => ({
  updateBookingIntakeStatus: updateBookingIntakeStatusMock,
}));

class InMemoryAuthRepository implements AuthRepository {
  constructor(
    private readonly users: AuthUser[] = [],
    private readonly sessions: AuthSessionRecord[] = [],
    private readonly verificationChallenges: VerificationChallengeRecord[] = [],
  ) {}

  async getUserById(userId: string): Promise<AuthUser | null> {
    return this.users.find((user) => user.userId === userId) ?? null;
  }

  async getUserByEmail(email: string): Promise<AuthUser | null> {
    return this.users.find((user) => user.email === email) ?? null;
  }

  async listUsers(): Promise<AuthUser[]> {
    return [...this.users];
  }

  async saveUser(user: AuthUser): Promise<void> {
    const next = this.users.filter((current) => current.userId !== user.userId);
    next.push(user);
    this.users.splice(0, this.users.length, ...next);
  }

  async deleteUser(userId: string): Promise<void> {
    const next = this.users.filter((user) => user.userId !== userId);
    this.users.splice(0, this.users.length, ...next);
  }

  async getSessionById(sessionId: string): Promise<AuthSessionRecord | null> {
    return this.sessions.find((session) => session.sessionId === sessionId) ?? null;
  }

  async saveSession(session: AuthSessionRecord): Promise<void> {
    const next = this.sessions.filter((current) => current.sessionId !== session.sessionId);
    next.push(session);
    this.sessions.splice(0, this.sessions.length, ...next);
  }

  async deleteSession(sessionId: string): Promise<void> {
    const next = this.sessions.filter((session) => session.sessionId !== sessionId);
    this.sessions.splice(0, this.sessions.length, ...next);
  }

  async deleteSessionsByUserId(userId: string): Promise<void> {
    const next = this.sessions.filter((session) => session.userId !== userId);
    this.sessions.splice(0, this.sessions.length, ...next);
  }

  async getVerificationChallengeByEmail(email: string): Promise<VerificationChallengeRecord | null> {
    return this.verificationChallenges.find((challenge) => challenge.email === email) ?? null;
  }

  async saveVerificationChallenge(challenge: VerificationChallengeRecord): Promise<void> {
    const next = this.verificationChallenges.filter((current) => current.email !== challenge.email);
    next.push(challenge);
    this.verificationChallenges.splice(0, this.verificationChallenges.length, ...next);
  }

  async deleteVerificationChallengeByEmail(email: string): Promise<void> {
    const next = this.verificationChallenges.filter((challenge) => challenge.email !== email);
    this.verificationChallenges.splice(0, this.verificationChallenges.length, ...next);
  }
}

class InMemoryBookingIntakeRepository implements BookingIntakeRepository {
  private records: BookingIntakeRecord[] = [];

  async save(record: BookingIntakeRecord): Promise<void> {
    this.records = this.records.filter((current) => current.intakeId !== record.intakeId);
    this.records.push(record);
  }

  async getById(intakeId: string): Promise<BookingIntakeRecord | null> {
    return this.records.find((record) => record.intakeId === intakeId) ?? null;
  }

  async listAll(): Promise<BookingIntakeRecord[]> {
    return [...this.records];
  }

  async delete(intakeId: string): Promise<void> {
    this.records = this.records.filter((record) => record.intakeId !== intakeId);
  }
}

class InMemoryFollowUpRepository implements FollowUpRepository {
  private records: FollowUpRecord[] = [];

  async save(record: FollowUpRecord): Promise<void> {
    this.records = this.records.filter((current) => current.followUpId !== record.followUpId);
    this.records.push(record);
  }

  async getById(followUpId: string): Promise<FollowUpRecord | null> {
    return this.records.find((record) => record.followUpId === followUpId) ?? null;
  }

  async getByIntakeId(intakeId: string): Promise<FollowUpRecord | null> {
    return this.records.find((record) => record.intakeId === intakeId) ?? null;
  }

  async getByLeadId(leadId: string): Promise<FollowUpRecord | null> {
    return this.records.find((record) => record.leadId === leadId) ?? null;
  }

  async listAll(): Promise<FollowUpRecord[]> {
    return [...this.records];
  }

  async delete(followUpId: string): Promise<void> {
    this.records = this.records.filter((record) => record.followUpId !== followUpId);
  }
}

class InMemoryLeadRepository implements LeadRepository {
  constructor(private readonly records: LeadQualificationRecord[]) {}

  async save(record: LeadQualificationRecord): Promise<void> {
    const next = this.records.filter((current) => current.leadId !== record.leadId);
    next.push(record);
    this.records.splice(0, this.records.length, ...next);
  }

  async getById(leadId: string): Promise<LeadQualificationRecord | null> {
    return this.records.find((record) => record.leadId === leadId) ?? null;
  }

  async listAll(): Promise<LeadQualificationRecord[]> {
    return [...this.records];
  }

  async listByUserId(userId: string): Promise<LeadQualificationRecord[]> {
    return this.records.filter((record) => record.userId === userId);
  }

  async delete(leadId: string): Promise<void> {
    const next = this.records.filter((record) => record.leadId !== leadId);
    this.records.splice(0, this.records.length, ...next);
  }
}

class InMemoryConversationRepository implements ConversationRepository {
  constructor(private readonly conversations = [createConversation("owner-1", "Follow-up thread")]) {}

  async getById(conversationId: string) {
    return this.conversations.find((conversation) => conversation.conversationId === conversationId) ?? null;
  }

  async listByUserId(userId: string) {
    return this.conversations.filter((conversation) => conversation.userId === userId);
  }

  async listAll() {
    return [...this.conversations];
  }

  async save() {
    return undefined;
  }

  async delete(conversationId: string) {
    const next = this.conversations.filter((conversation) => conversation.conversationId !== conversationId);
    this.conversations.splice(0, this.conversations.length, ...next);
  }
}

describe("follow-up workflow", () => {
  it("creates an awaiting_response follow-up when a booking intake is submitted", async () => {
    const bookingRepository = new InMemoryBookingIntakeRepository();
    const followUpRepository = new InMemoryFollowUpRepository();

    const result = await submitBookingIntake(
      {
        leadId: "lead-1",
        conversationId: "conversation-1",
        userId: "user-1",
        contactName: "Jean",
        contactEmail: "JEAN@example.com",
        requestedService: "training",
        preferredNextStep: "consultation_call",
        availabilityNotes: "Next Tuesday afternoon",
      },
      bookingRepository,
      followUpRepository,
    );

    expect(result.intake.contactEmail).toBe("jean@example.com");
    expect(result.followUp.intakeId).toBe(result.intake.intakeId);
    expect(result.followUp.leadId).toBe("lead-1");
    expect(result.followUp.state).toBe("awaiting_response");
    expect(result.followUp.ownerActionRequired).toBe(true);

    const savedFollowUps = await followUpRepository.listAll();
    expect(savedFollowUps).toHaveLength(1);
    expect(savedFollowUps[0]?.followUpId).toBe(result.followUp.followUpId);
  });

  it("creates a lead-only awaiting_response follow-up when qualification is submitted", async () => {
    const leadRepository = new InMemoryLeadRepository([]);
    const followUpRepository = new InMemoryFollowUpRepository();

    const result = await submitLeadQualification(
      {
        conversationId: "conversation-1",
        userId: "user-1",
        organizationContext: "Growing consultancy",
        problemStatement: "Needs clearer service positioning",
        desiredOutcome: "Turn expertise into a cleaner offer ladder",
        serviceCategory: "strategy",
        urgency: "this_quarter",
      },
      leadRepository,
      followUpRepository,
    );

    expect(result.followUp.leadId).toBe(result.lead.leadId);
    expect(result.followUp.intakeId).toBeNull();
    expect(result.followUp.state).toBe("awaiting_response");
    expect(result.followUp.ownerActionRequired).toBe(true);

    const savedFollowUps = await followUpRepository.listAll();
    expect(savedFollowUps).toHaveLength(1);
    expect(savedFollowUps[0]).toMatchObject({
      leadId: result.lead.leadId,
      intakeId: null,
      state: "awaiting_response",
    });
  });

  it("feeds follow-up queue and summary counts into the admin dashboard", async () => {
    const bookingRepository = new InMemoryBookingIntakeRepository();
    const followUpRepository = new InMemoryFollowUpRepository();
    const userConversation = createConversation("user-1", "Follow-up thread");

    const bookingResult = await submitBookingIntake(
      {
        leadId: "lead-1",
        conversationId: userConversation.conversationId,
        userId: "user-1",
        contactEmail: "owner@example.com",
        requestedService: "strategy",
        preferredNextStep: "project_discussion",
      },
      bookingRepository,
      followUpRepository,
    );

    const leadRepository = new InMemoryLeadRepository([
      {
        leadId: "lead-1",
        conversationId: null,
        userId: "user-1",
        organizationContext: "Regional manufacturer",
        problemStatement: "Needs stronger delivery systems",
        desiredOutcome: "Launch a training plan",
        serviceCategory: "strategy",
        urgency: "this_month",
        status: "qualified",
        createdAt: "2026-03-13T10:00:00.000Z",
        updatedAt: "2026-03-13T10:00:00.000Z",
      },
    ]);
    const conversationRepository = new InMemoryConversationRepository([userConversation]);
    const authRepository = new InMemoryAuthRepository([
      {
        userId: "owner-1",
        email: "owner@example.com",
        role: "owner_admin",
        status: "active",
        createdAt: "2026-03-13T10:00:00.000Z",
        updatedAt: "2026-03-13T10:00:00.000Z",
      },
      {
        userId: "user-1",
        email: "user@example.com",
        role: "user",
        status: "active",
        createdAt: "2026-03-13T10:00:00.000Z",
        updatedAt: "2026-03-13T10:00:00.000Z",
      },
    ]);

    const dashboard = await getAdminDashboardSummary(
      authRepository,
      leadRepository,
      bookingRepository,
      conversationRepository,
      followUpRepository,
    );

    expect(dashboard.summary.followUpAwaitingResponse).toBe(1);
    expect(dashboard.summary.registeredUsers).toBe(2);
    expect(dashboard.followUpSummary.awaiting_response).toBe(1);
    expect(dashboard.followUpQueue).toHaveLength(1);
    expect(dashboard.accountQueue[0]).toMatchObject({
      email: "owner@example.com",
      role: "owner_admin",
    });
    expect(dashboard.accountQueue[1]).toMatchObject({
      email: "user@example.com",
      conversationCount: 1,
      leadCount: 1,
      bookingIntakeCount: 1,
      followUpCount: 1,
    });
    expect(dashboard.leadQueue[0]).toMatchObject({
      leadId: "lead-1",
      problemStatement: "Needs stronger delivery systems",
      desiredOutcome: "Launch a training plan",
    });
    expect(dashboard.bookingQueue[0]).toMatchObject({
      intakeId: bookingResult.intake.intakeId,
      contactEmail: "owner@example.com",
      linkedLeadId: "lead-1",
      availabilityNotes: null,
    });
    expect(dashboard.followUpQueue[0]).toMatchObject({
      followUpId: bookingResult.followUp.followUpId,
      intakeId: bookingResult.intake.intakeId,
      state: "awaiting_response",
      ownerActionRequired: true,
    });
  });

  it("updates booking status and removes confirmed intakes from open intake counts", async () => {
    const bookingRepository = new InMemoryBookingIntakeRepository();
    const followUpRepository = new InMemoryFollowUpRepository();

    const bookingResult = await submitBookingIntake(
      {
        leadId: "lead-1",
        contactEmail: "owner@example.com",
        requestedService: "strategy",
        preferredNextStep: "project_discussion",
      },
      bookingRepository,
      followUpRepository,
    );

    const pendingReview = transitionBookingIntakeStatus(bookingResult.intake, "pending_review");
    await bookingRepository.save(pendingReview);
    const confirmed = transitionBookingIntakeStatus(pendingReview, "confirmed");
    await bookingRepository.save(confirmed);

    expect(confirmed.status).toBe("confirmed");

    const leadRepository = new InMemoryLeadRepository([]);
    const conversationRepository = new InMemoryConversationRepository();
    const authRepository = new InMemoryAuthRepository();
    const dashboard = await getAdminDashboardSummary(
      authRepository,
      leadRepository,
      bookingRepository,
      conversationRepository,
      followUpRepository,
    );

    expect(dashboard.summary.openIntakes).toBe(0);
    expect(dashboard.bookingQueue[0]).toMatchObject({
      intakeId: confirmed.intakeId,
      status: "confirmed",
    });
  });

  it("updates lead status and removes closed leads from the new lead summary count", async () => {
    const leadRepository = new InMemoryLeadRepository([
      {
        leadId: "lead-1",
        conversationId: null,
        userId: "user-1",
        organizationContext: "Regional manufacturer",
        problemStatement: "Needs stronger delivery systems",
        desiredOutcome: "Launch a training plan",
        serviceCategory: "strategy",
        urgency: "this_month",
        status: "qualified",
        createdAt: "2026-03-13T10:00:00.000Z",
        updatedAt: "2026-03-13T10:00:00.000Z",
      },
    ]);
    const closedLead = transitionLeadStatus((await leadRepository.getById("lead-1"))!, "closed");
    await leadRepository.save(closedLead);

    const dashboard = await getAdminDashboardSummary(
      new InMemoryAuthRepository(),
      leadRepository,
      new InMemoryBookingIntakeRepository(),
      new InMemoryConversationRepository(),
      new InMemoryFollowUpRepository(),
    );

    expect(dashboard.summary.newLeads).toBe(0);
    expect(dashboard.leadQueue[0]).toMatchObject({
      leadId: "lead-1",
      status: "closed",
    });
  });
});

describe("follow-up update route", () => {
  it("rejects non-owner access", async () => {
    sessionState.role = "public";

    const { PATCH } = await import("@/app/api/follow-ups/[followUpId]/route");
    const request = new NextRequest("http://localhost/api/follow-ups/follow-up-1", {
      method: "PATCH",
      body: JSON.stringify({ state: "closed" satisfies FollowUpState }),
      headers: {
        "Content-Type": "application/json",
      },
    });

    const response = await PATCH(request, { params: Promise.resolve({ followUpId: "follow-up-1" }) });

    expect(response.status).toBe(403);
    await expect(response.json()).resolves.toEqual({ error: "Owner/admin access required." });
  });

  it("updates a follow-up for owner_admin users", async () => {
    sessionState.role = "owner_admin";
    updateFollowUpStateMock.mockResolvedValue({
      followUpId: "follow-up-1",
      leadId: "lead-1",
      intakeId: "intake-1",
      state: "closed",
      ownerActionRequired: false,
      lastActionAt: "2026-03-13T10:00:00.000Z",
      createdAt: "2026-03-13T09:00:00.000Z",
      updatedAt: "2026-03-13T10:00:00.000Z",
    });

    const { PATCH } = await import("@/app/api/follow-ups/[followUpId]/route");
    const request = new NextRequest("http://localhost/api/follow-ups/follow-up-1", {
      method: "PATCH",
      body: JSON.stringify({ state: "closed" satisfies FollowUpState }),
      headers: {
        "Content-Type": "application/json",
      },
    });

    const response = await PATCH(request, { params: Promise.resolve({ followUpId: "follow-up-1" }) });
    const payload = await response.json();

    expect(response.status).toBe(200);
    expect(updateFollowUpStateMock).toHaveBeenCalledWith("follow-up-1", "closed", {});
    expect(payload.followUp).toMatchObject({
      followUpId: "follow-up-1",
      state: "closed",
      ownerActionRequired: false,
    });
  });
});

describe("booking intake update route", () => {
  it("rejects non-owner access", async () => {
    sessionState.role = "public";

    const { PATCH } = await import("@/app/api/booking-intake/[intakeId]/route");
    const request = new NextRequest("http://localhost/api/booking-intake/intake-1", {
      method: "PATCH",
      body: JSON.stringify({ status: "closed" }),
      headers: {
        "Content-Type": "application/json",
      },
    });

    const response = await PATCH(request, { params: Promise.resolve({ intakeId: "intake-1" }) });

    expect(response.status).toBe(403);
    await expect(response.json()).resolves.toEqual({ error: "Owner/admin access required." });
  });

  it("updates a booking intake for owner_admin users", async () => {
    sessionState.role = "owner_admin";
    updateBookingIntakeStatusMock.mockResolvedValue({
      intakeId: "intake-1",
      leadId: "lead-1",
      conversationId: null,
      userId: "owner-1",
      contactName: "Jean",
      contactEmail: "jean@example.com",
      requestedService: "strategy",
      preferredNextStep: "project_discussion",
      availabilityNotes: null,
      status: "confirmed",
      createdAt: "2026-03-13T09:00:00.000Z",
      updatedAt: "2026-03-13T10:00:00.000Z",
    });

    const { PATCH } = await import("@/app/api/booking-intake/[intakeId]/route");
    const request = new NextRequest("http://localhost/api/booking-intake/intake-1", {
      method: "PATCH",
      body: JSON.stringify({ status: "confirmed" }),
      headers: {
        "Content-Type": "application/json",
      },
    });

    const response = await PATCH(request, { params: Promise.resolve({ intakeId: "intake-1" }) });
    const payload = await response.json();

    expect(response.status).toBe(200);
    expect(updateBookingIntakeStatusMock).toHaveBeenCalledWith("intake-1", "confirmed", {});
    expect(payload.intake).toMatchObject({
      intakeId: "intake-1",
      status: "confirmed",
    });
  });
});

describe("lead update route", () => {
  it("rejects non-owner access", async () => {
    sessionState.role = "public";

    const { PATCH } = await import("@/app/api/leads/[leadId]/route");
    const request = new NextRequest("http://localhost/api/leads/lead-1", {
      method: "PATCH",
      body: JSON.stringify({ status: "closed" }),
      headers: {
        "Content-Type": "application/json",
      },
    });

    const response = await PATCH(request, { params: Promise.resolve({ leadId: "lead-1" }) });

    expect(response.status).toBe(403);
    await expect(response.json()).resolves.toEqual({ error: "Owner/admin access required." });
  });

  it("updates a lead for owner_admin users", async () => {
    sessionState.role = "owner_admin";
    updateLeadStatusMock.mockResolvedValue({
      leadId: "lead-1",
      conversationId: null,
      userId: "owner-1",
      organizationContext: "B2B SaaS team",
      problemStatement: "Prioritization is inconsistent",
      desiredOutcome: "A clearer roadmap",
      serviceCategory: "strategy",
      urgency: "this_month",
      status: "closed",
      createdAt: "2026-03-13T09:00:00.000Z",
      updatedAt: "2026-03-13T10:00:00.000Z",
    });

    const { PATCH } = await import("@/app/api/leads/[leadId]/route");
    const request = new NextRequest("http://localhost/api/leads/lead-1", {
      method: "PATCH",
      body: JSON.stringify({ status: "closed" }),
      headers: {
        "Content-Type": "application/json",
      },
    });

    const response = await PATCH(request, { params: Promise.resolve({ leadId: "lead-1" }) });
    const payload = await response.json();

    expect(response.status).toBe(200);
    expect(updateLeadStatusMock).toHaveBeenCalledWith("lead-1", "closed", {});
    expect(payload.lead).toMatchObject({
      leadId: "lead-1",
      status: "closed",
    });
  });
});