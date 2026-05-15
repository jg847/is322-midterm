import { describe, expect, it } from "vitest";

import type { BookingIntakeRepository } from "@/core/booking/application/ports/booking-intake-repository";
import type { BookingIntakeRecord } from "@/core/booking/domain/booking-intake";
import type { ConversationRepository } from "@/core/conversations/application/ports/conversation-repository";
import type { Conversation } from "@/core/conversations/domain/conversation";
import type { FollowUpRepository } from "@/core/follow-up/application/ports/follow-up-repository";
import type { FollowUpRecord } from "@/core/follow-up/domain/follow-up";
import type { LeadRepository } from "@/core/leads/application/ports/lead-repository";
import type { LeadQualificationRecord } from "@/core/leads/domain/lead";
import { runRetentionCleanup } from "@/core/trust/application/use-cases/run-retention-cleanup";

class InMemoryConversationRepository implements ConversationRepository {
  constructor(private readonly records: Conversation[]) {}

  async save(record: Conversation): Promise<void> {
    const next = this.records.filter((current) => current.conversationId !== record.conversationId);
    next.push(record);
    this.records.splice(0, this.records.length, ...next);
  }

  async getById(conversationId: string): Promise<Conversation | null> {
    return this.records.find((record) => record.conversationId === conversationId) ?? null;
  }

  async listAll(): Promise<Conversation[]> {
    return [...this.records];
  }

  async listByUserId(userId: string): Promise<Conversation[]> {
    return this.records.filter((record) => record.userId === userId);
  }

  async delete(conversationId: string): Promise<void> {
    const next = this.records.filter((record) => record.conversationId !== conversationId);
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

class InMemoryBookingRepository implements BookingIntakeRepository {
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

describe("retention cleanup", () => {
  it("deletes stale conversations and closed operational records past their retention windows", async () => {
    const conversationRepository = new InMemoryConversationRepository([
      {
        conversationId: "conversation-stale",
        userId: "user-1",
        title: "Old conversation",
        status: "active",
        createdAt: "2024-01-01T00:00:00.000Z",
        updatedAt: "2024-01-01T00:00:00.000Z",
        messages: [],
      },
      {
        conversationId: "conversation-recent",
        userId: "user-1",
        title: "Recent conversation",
        status: "active",
        createdAt: "2026-02-01T00:00:00.000Z",
        updatedAt: "2026-02-01T00:00:00.000Z",
        messages: [],
      },
    ]);
    const leadRepository = new InMemoryLeadRepository([
      {
        leadId: "lead-stale",
        conversationId: null,
        userId: "user-1",
        organizationContext: "Consultancy",
        problemStatement: "Old lead",
        desiredOutcome: "Clean up",
        serviceCategory: "strategy",
        urgency: "exploring",
        status: "closed",
        createdAt: "2025-01-01T00:00:00.000Z",
        updatedAt: "2025-01-01T00:00:00.000Z",
      },
      {
        leadId: "lead-active",
        conversationId: null,
        userId: "user-1",
        organizationContext: "Consultancy",
        problemStatement: "Current lead",
        desiredOutcome: "Keep",
        serviceCategory: "strategy",
        urgency: "exploring",
        status: "qualified",
        createdAt: "2026-02-01T00:00:00.000Z",
        updatedAt: "2026-02-01T00:00:00.000Z",
      },
    ]);
    const bookingRepository = new InMemoryBookingRepository([
      {
        intakeId: "booking-stale",
        leadId: null,
        conversationId: null,
        userId: "user-1",
        contactName: "Jean",
        contactEmail: "user@example.com",
        requestedService: "training",
        preferredNextStep: "consultation_call",
        availabilityNotes: null,
        status: "closed",
        createdAt: "2025-01-01T00:00:00.000Z",
        updatedAt: "2025-01-01T00:00:00.000Z",
      },
      {
        intakeId: "booking-recent",
        leadId: null,
        conversationId: null,
        userId: "user-1",
        contactName: "Jean",
        contactEmail: "user@example.com",
        requestedService: "training",
        preferredNextStep: "consultation_call",
        availabilityNotes: null,
        status: "confirmed",
        createdAt: "2026-02-01T00:00:00.000Z",
        updatedAt: "2026-02-01T00:00:00.000Z",
      },
    ]);
    const followUpRepository = new InMemoryFollowUpRepository([
      {
        followUpId: "follow-up-lead-stale",
        leadId: "lead-stale",
        intakeId: null,
        state: "awaiting_response",
        ownerActionRequired: true,
        lastActionAt: "2025-01-01T00:00:00.000Z",
        createdAt: "2025-01-01T00:00:00.000Z",
        updatedAt: "2025-01-01T00:00:00.000Z",
      },
      {
        followUpId: "follow-up-booking-stale",
        leadId: null,
        intakeId: "booking-stale",
        state: "closed",
        ownerActionRequired: false,
        lastActionAt: "2025-01-01T00:00:00.000Z",
        createdAt: "2025-01-01T00:00:00.000Z",
        updatedAt: "2025-01-01T00:00:00.000Z",
      },
      {
        followUpId: "follow-up-orphan-stale",
        leadId: null,
        intakeId: null,
        state: "closed",
        ownerActionRequired: false,
        lastActionAt: "2025-01-01T00:00:00.000Z",
        createdAt: "2025-01-01T00:00:00.000Z",
        updatedAt: "2025-01-01T00:00:00.000Z",
      },
      {
        followUpId: "follow-up-recent",
        leadId: null,
        intakeId: "booking-recent",
        state: "awaiting_response",
        ownerActionRequired: true,
        lastActionAt: "2026-02-01T00:00:00.000Z",
        createdAt: "2026-02-01T00:00:00.000Z",
        updatedAt: "2026-02-01T00:00:00.000Z",
      },
    ]);

    const result = await runRetentionCleanup(
      {
        conversationMaxAgeDays: 365,
        closedLeadMaxAgeDays: 180,
        closedBookingMaxAgeDays: 180,
        closedFollowUpMaxAgeDays: 180,
      },
      {
        conversationRepository,
        leadRepository,
        bookingIntakeRepository: bookingRepository,
        followUpRepository,
      },
      new Date("2026-03-13T00:00:00.000Z"),
    );

    expect(result).toMatchObject({
      deletedConversations: 1,
      deletedLeads: 1,
      deletedBookingIntakes: 1,
      deletedFollowUps: 3,
    });
    await expect(conversationRepository.getById("conversation-stale")).resolves.toBeNull();
    await expect(conversationRepository.getById("conversation-recent")).resolves.not.toBeNull();
    await expect(leadRepository.getById("lead-stale")).resolves.toBeNull();
    await expect(leadRepository.getById("lead-active")).resolves.not.toBeNull();
    await expect(bookingRepository.getById("booking-stale")).resolves.toBeNull();
    await expect(bookingRepository.getById("booking-recent")).resolves.not.toBeNull();
    await expect(followUpRepository.getById("follow-up-lead-stale")).resolves.toBeNull();
    await expect(followUpRepository.getById("follow-up-booking-stale")).resolves.toBeNull();
    await expect(followUpRepository.getById("follow-up-orphan-stale")).resolves.toBeNull();
    await expect(followUpRepository.getById("follow-up-recent")).resolves.not.toBeNull();
  });

  it("preserves recent records that are still inside their retention windows", async () => {
    const conversationRepository = new InMemoryConversationRepository([
      {
        conversationId: "conversation-recent",
        userId: "user-1",
        title: "Recent conversation",
        status: "active",
        createdAt: "2026-03-01T00:00:00.000Z",
        updatedAt: "2026-03-01T00:00:00.000Z",
        messages: [],
      },
    ]);
    const leadRepository = new InMemoryLeadRepository([
      {
        leadId: "lead-recent-closed",
        conversationId: null,
        userId: "user-1",
        organizationContext: "Consultancy",
        problemStatement: "Recent lead",
        desiredOutcome: "Keep",
        serviceCategory: "strategy",
        urgency: "exploring",
        status: "closed",
        createdAt: "2026-03-01T00:00:00.000Z",
        updatedAt: "2026-03-01T00:00:00.000Z",
      },
    ]);
    const bookingRepository = new InMemoryBookingRepository([
      {
        intakeId: "booking-recent-closed",
        leadId: null,
        conversationId: null,
        userId: "user-1",
        contactName: "Jean",
        contactEmail: "user@example.com",
        requestedService: "training",
        preferredNextStep: "consultation_call",
        availabilityNotes: null,
        status: "closed",
        createdAt: "2026-03-01T00:00:00.000Z",
        updatedAt: "2026-03-01T00:00:00.000Z",
      },
    ]);
    const followUpRepository = new InMemoryFollowUpRepository([
      {
        followUpId: "follow-up-recent-closed",
        leadId: null,
        intakeId: null,
        state: "closed",
        ownerActionRequired: false,
        lastActionAt: "2026-03-01T00:00:00.000Z",
        createdAt: "2026-03-01T00:00:00.000Z",
        updatedAt: "2026-03-01T00:00:00.000Z",
      },
    ]);

    const result = await runRetentionCleanup(
      {
        conversationMaxAgeDays: 365,
        closedLeadMaxAgeDays: 180,
        closedBookingMaxAgeDays: 180,
        closedFollowUpMaxAgeDays: 180,
      },
      {
        conversationRepository,
        leadRepository,
        bookingIntakeRepository: bookingRepository,
        followUpRepository,
      },
      new Date("2026-03-13T00:00:00.000Z"),
    );

    expect(result).toMatchObject({
      deletedConversations: 0,
      deletedLeads: 0,
      deletedBookingIntakes: 0,
      deletedFollowUps: 0,
    });
  });
});