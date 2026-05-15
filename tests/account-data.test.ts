import { describe, expect, it } from "vitest";

import type { AuthRepository } from "@/core/auth/application/ports/auth-repository";
import { deleteAccountData } from "@/core/auth/application/use-cases/delete-account-data";
import { exportAccountData } from "@/core/auth/application/use-cases/export-account-data";
import type { AuthSessionRecord, AuthUser, VerificationChallengeRecord } from "@/core/auth/domain/auth-records";
import type { BookingIntakeRepository } from "@/core/booking/application/ports/booking-intake-repository";
import type { BookingIntakeRecord } from "@/core/booking/domain/booking-intake";
import type { ConversationRepository } from "@/core/conversations/application/ports/conversation-repository";
import { createConversation, type Conversation } from "@/core/conversations/domain/conversation";
import type { FollowUpRepository } from "@/core/follow-up/application/ports/follow-up-repository";
import type { FollowUpRecord } from "@/core/follow-up/domain/follow-up";
import type { LeadRepository } from "@/core/leads/application/ports/lead-repository";
import type { LeadQualificationRecord } from "@/core/leads/domain/lead";

class InMemoryAuthRepository implements AuthRepository {
  constructor(
    private readonly users: AuthUser[],
    private readonly sessions: AuthSessionRecord[],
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

class InMemoryConversationRepository implements ConversationRepository {
  constructor(private readonly records: Conversation[]) {}

  async getById(conversationId: string): Promise<Conversation | null> {
    return this.records.find((conversation) => conversation.conversationId === conversationId) ?? null;
  }

  async listAll(): Promise<Conversation[]> {
    return [...this.records];
  }

  async listByUserId(userId: string): Promise<Conversation[]> {
    return this.records.filter((conversation) => conversation.userId === userId);
  }

  async save(conversation: Conversation): Promise<void> {
    const next = this.records.filter((current) => current.conversationId !== conversation.conversationId);
    next.push(conversation);
    this.records.splice(0, this.records.length, ...next);
  }

  async delete(conversationId: string): Promise<void> {
    const next = this.records.filter((conversation) => conversation.conversationId !== conversationId);
    this.records.splice(0, this.records.length, ...next);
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

class InMemoryBookingIntakeRepository implements BookingIntakeRepository {
  constructor(private readonly records: BookingIntakeRecord[]) {}

  async save(record: BookingIntakeRecord): Promise<void> {
    const next = this.records.filter((current) => current.intakeId !== record.intakeId);
    next.push(record);
    this.records.splice(0, this.records.length, ...next);
  }

  async getById(intakeId: string): Promise<BookingIntakeRecord | null> {
    return this.records.find((record) => record.intakeId === intakeId) ?? null;
  }

  async listAll(): Promise<BookingIntakeRecord[]> {
    return [...this.records];
  }

  async delete(intakeId: string): Promise<void> {
    const next = this.records.filter((record) => record.intakeId !== intakeId);
    this.records.splice(0, this.records.length, ...next);
  }
}

class InMemoryFollowUpRepository implements FollowUpRepository {
  constructor(private readonly records: FollowUpRecord[]) {}

  async save(record: FollowUpRecord): Promise<void> {
    const next = this.records.filter((current) => current.followUpId !== record.followUpId);
    next.push(record);
    this.records.splice(0, this.records.length, ...next);
  }

  async getById(followUpId: string): Promise<FollowUpRecord | null> {
    return this.records.find((record) => record.followUpId === followUpId) ?? null;
  }

  async getByLeadId(leadId: string): Promise<FollowUpRecord | null> {
    return this.records.find((record) => record.leadId === leadId) ?? null;
  }

  async getByIntakeId(intakeId: string): Promise<FollowUpRecord | null> {
    return this.records.find((record) => record.intakeId === intakeId) ?? null;
  }

  async listAll(): Promise<FollowUpRecord[]> {
    return [...this.records];
  }

  async delete(followUpId: string): Promise<void> {
    const next = this.records.filter((record) => record.followUpId !== followUpId);
    this.records.splice(0, this.records.length, ...next);
  }
}

describe("account data workflows", () => {
  it("exports only the signed-in user's records", async () => {
    const conversation = createConversation("user-1", "Saved chat");
    const authRepository = new InMemoryAuthRepository(
      [
        {
          userId: "user-1",
          email: "user@example.com",
          role: "user",
          status: "active",
          createdAt: "2026-03-13T10:00:00.000Z",
          updatedAt: "2026-03-13T10:00:00.000Z",
        },
      ],
      [],
    );
    const conversationRepository = new InMemoryConversationRepository([
      conversation,
      createConversation("user-2", "Other chat"),
    ]);
    const leadRepository = new InMemoryLeadRepository([
      {
        leadId: "lead-1",
        conversationId: conversation.conversationId,
        userId: "user-1",
        organizationContext: "Consultancy",
        problemStatement: "Needs packaging",
        desiredOutcome: "Clearer offers",
        serviceCategory: "strategy",
        urgency: "this_month",
        status: "qualified",
        createdAt: "2026-03-13T10:00:00.000Z",
        updatedAt: "2026-03-13T10:00:00.000Z",
      },
      {
        leadId: "lead-2",
        conversationId: null,
        userId: "user-2",
        organizationContext: "Other org",
        problemStatement: "Other problem",
        desiredOutcome: "Other outcome",
        serviceCategory: "training",
        urgency: "exploring",
        status: "qualified",
        createdAt: "2026-03-13T10:00:00.000Z",
        updatedAt: "2026-03-13T10:00:00.000Z",
      },
    ]);
    const bookingRepository = new InMemoryBookingIntakeRepository([
      {
        intakeId: "intake-1",
        leadId: "lead-1",
        conversationId: conversation.conversationId,
        userId: "user-1",
        contactName: "Jean",
        contactEmail: "user@example.com",
        requestedService: "strategy",
        preferredNextStep: "consultation_call",
        availabilityNotes: null,
        status: "submitted",
        createdAt: "2026-03-13T10:00:00.000Z",
        updatedAt: "2026-03-13T10:00:00.000Z",
      },
      {
        intakeId: "intake-2",
        leadId: "lead-2",
        conversationId: null,
        userId: "user-2",
        contactName: "Other",
        contactEmail: "other@example.com",
        requestedService: "training",
        preferredNextStep: "email_follow_up",
        availabilityNotes: null,
        status: "submitted",
        createdAt: "2026-03-13T10:00:00.000Z",
        updatedAt: "2026-03-13T10:00:00.000Z",
      },
    ]);
    const followUpRepository = new InMemoryFollowUpRepository([
      {
        followUpId: "follow-up-1",
        leadId: "lead-1",
        intakeId: "intake-1",
        state: "awaiting_response",
        ownerActionRequired: true,
        lastActionAt: "2026-03-13T10:00:00.000Z",
        createdAt: "2026-03-13T10:00:00.000Z",
        updatedAt: "2026-03-13T10:00:00.000Z",
      },
      {
        followUpId: "follow-up-2",
        leadId: "lead-2",
        intakeId: "intake-2",
        state: "awaiting_response",
        ownerActionRequired: true,
        lastActionAt: "2026-03-13T10:00:00.000Z",
        createdAt: "2026-03-13T10:00:00.000Z",
        updatedAt: "2026-03-13T10:00:00.000Z",
      },
    ]);

    const payload = await exportAccountData("user-1", {
      authRepository,
      conversationRepository,
      leadRepository,
      bookingIntakeRepository: bookingRepository,
      followUpRepository,
    });

    expect(payload).not.toBeNull();
    expect(payload?.user.email).toBe("user@example.com");
    expect(payload?.summary).toEqual({
      conversations: 1,
      leads: 1,
      bookingIntakes: 1,
      followUps: 1,
    });
    expect(payload?.conversations.map((item) => item.userId)).toEqual(["user-1"]);
    expect(payload?.leads.map((item) => item.userId)).toEqual(["user-1"]);
    expect(payload?.bookingIntakes.map((item) => item.userId)).toEqual(["user-1"]);
    expect(payload?.followUps.map((item) => item.followUpId)).toEqual(["follow-up-1"]);
  });

  it("deletes the user's account and all linked data", async () => {
    const conversation = createConversation("user-1", "Saved chat");
    const authRepository = new InMemoryAuthRepository(
      [
        {
          userId: "user-1",
          email: "user@example.com",
          role: "user",
          status: "active",
          createdAt: "2026-03-13T10:00:00.000Z",
          updatedAt: "2026-03-13T10:00:00.000Z",
        },
        {
          userId: "user-2",
          email: "other@example.com",
          role: "user",
          status: "active",
          createdAt: "2026-03-13T10:00:00.000Z",
          updatedAt: "2026-03-13T10:00:00.000Z",
        },
      ],
      [
        {
          sessionId: "session-1",
          userId: "user-1",
          createdAt: "2026-03-13T10:00:00.000Z",
          expiresAt: "2026-04-13T10:00:00.000Z",
        },
        {
          sessionId: "session-2",
          userId: "user-2",
          createdAt: "2026-03-13T10:00:00.000Z",
          expiresAt: "2026-04-13T10:00:00.000Z",
        },
      ],
    );
    const conversationRepository = new InMemoryConversationRepository([
      conversation,
      createConversation("user-2", "Other chat"),
    ]);
    const leadRepository = new InMemoryLeadRepository([
      {
        leadId: "lead-1",
        conversationId: conversation.conversationId,
        userId: "user-1",
        organizationContext: "Consultancy",
        problemStatement: "Needs packaging",
        desiredOutcome: "Clearer offers",
        serviceCategory: "strategy",
        urgency: "this_month",
        status: "qualified",
        createdAt: "2026-03-13T10:00:00.000Z",
        updatedAt: "2026-03-13T10:00:00.000Z",
      },
      {
        leadId: "lead-2",
        conversationId: null,
        userId: "user-2",
        organizationContext: "Other org",
        problemStatement: "Other problem",
        desiredOutcome: "Other outcome",
        serviceCategory: "training",
        urgency: "exploring",
        status: "qualified",
        createdAt: "2026-03-13T10:00:00.000Z",
        updatedAt: "2026-03-13T10:00:00.000Z",
      },
    ]);
    const bookingRepository = new InMemoryBookingIntakeRepository([
      {
        intakeId: "intake-1",
        leadId: "lead-1",
        conversationId: conversation.conversationId,
        userId: "user-1",
        contactName: "Jean",
        contactEmail: "user@example.com",
        requestedService: "strategy",
        preferredNextStep: "consultation_call",
        availabilityNotes: null,
        status: "submitted",
        createdAt: "2026-03-13T10:00:00.000Z",
        updatedAt: "2026-03-13T10:00:00.000Z",
      },
      {
        intakeId: "intake-2",
        leadId: "lead-2",
        conversationId: null,
        userId: "user-2",
        contactName: "Other",
        contactEmail: "other@example.com",
        requestedService: "training",
        preferredNextStep: "email_follow_up",
        availabilityNotes: null,
        status: "submitted",
        createdAt: "2026-03-13T10:00:00.000Z",
        updatedAt: "2026-03-13T10:00:00.000Z",
      },
    ]);
    const followUpRepository = new InMemoryFollowUpRepository([
      {
        followUpId: "follow-up-1",
        leadId: "lead-1",
        intakeId: "intake-1",
        state: "awaiting_response",
        ownerActionRequired: true,
        lastActionAt: "2026-03-13T10:00:00.000Z",
        createdAt: "2026-03-13T10:00:00.000Z",
        updatedAt: "2026-03-13T10:00:00.000Z",
      },
      {
        followUpId: "follow-up-2",
        leadId: "lead-2",
        intakeId: "intake-2",
        state: "awaiting_response",
        ownerActionRequired: true,
        lastActionAt: "2026-03-13T10:00:00.000Z",
        createdAt: "2026-03-13T10:00:00.000Z",
        updatedAt: "2026-03-13T10:00:00.000Z",
      },
    ]);

    const result = await deleteAccountData("user-1", {
      authRepository,
      conversationRepository,
      leadRepository,
      bookingIntakeRepository: bookingRepository,
      followUpRepository,
    });

    expect(result).toEqual({
      deletedConversations: 1,
      deletedLeads: 1,
      deletedBookingIntakes: 1,
      deletedFollowUps: 1,
      deletedUserId: "user-1",
    });
    expect(await authRepository.getUserById("user-1")).toBeNull();
    expect(await authRepository.getSessionById("session-1")).toBeNull();
    expect((await conversationRepository.listAll()).map((item) => item.userId)).toEqual(["user-2"]);
    expect((await leadRepository.listAll()).map((item) => item.userId)).toEqual(["user-2"]);
    expect((await bookingRepository.listAll()).map((item) => item.userId)).toEqual(["user-2"]);
    expect((await followUpRepository.listAll()).map((item) => item.followUpId)).toEqual(["follow-up-2"]);
  });

  it("refuses to self-delete the owner admin account", async () => {
    const authRepository = new InMemoryAuthRepository(
      [
        {
          userId: "owner-1",
          email: "owner@example.com",
          role: "owner_admin",
          status: "active",
          createdAt: "2026-03-13T10:00:00.000Z",
          updatedAt: "2026-03-13T10:00:00.000Z",
        },
      ],
      [],
    );

    await expect(
      deleteAccountData("owner-1", {
        authRepository,
        conversationRepository: new InMemoryConversationRepository([]),
        leadRepository: new InMemoryLeadRepository([]),
        bookingIntakeRepository: new InMemoryBookingIntakeRepository([]),
        followUpRepository: new InMemoryFollowUpRepository([]),
      }),
    ).rejects.toThrow("Owner/admin accounts cannot be deleted from the self-service workspace.");
  });
});