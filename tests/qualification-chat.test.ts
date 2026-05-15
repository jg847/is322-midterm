import { describe, expect, it } from "vitest";

import type { BookingIntakeRepository } from "@/core/booking/application/ports/booking-intake-repository";
import type { BookingIntakeRecord } from "@/core/booking/domain/booking-intake";
import { createChatCompletion } from "@/core/chat/application/use-cases/create-chat-completion";
import type { FollowUpRepository } from "@/core/follow-up/application/ports/follow-up-repository";
import type { FollowUpRecord } from "@/core/follow-up/domain/follow-up";
import type { LeadRepository } from "@/core/leads/application/ports/lead-repository";
import type { LeadQualificationRecord } from "@/core/leads/domain/lead";

class InMemoryLeadRepository implements LeadRepository {
  constructor(private readonly records: LeadQualificationRecord[] = []) {}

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

class InMemoryFollowUpRepository implements FollowUpRepository {
  constructor(private readonly records: FollowUpRecord[] = []) {}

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

class InMemoryBookingIntakeRepository implements BookingIntakeRepository {
  constructor(private readonly records: BookingIntakeRecord[] = []) {}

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

describe("qualification chat", () => {
  it("asks for the next missing qualification field after a business-fit handoff", async () => {
    const completion = await createChatCompletion("We're a 12-person product team.", {
      chatModel: null,
      conversationHistory: [
        { role: "assistant", content: "Reply with your team context, problem, desired outcome, and timing, and I can point you to the strongest fit." },
        { role: "user", content: "We're a 12-person product team." },
      ],
      qualificationTools: {
        leadRepository: new InMemoryLeadRepository(),
        followUpRepository: new InMemoryFollowUpRepository(),
        userId: "user-1",
        conversationId: "conversation-1",
      },
    });

    expect(completion.source).toEqual({ type: "tool", toolName: "lead_qualification" });
    expect(completion.content).toContain("useful lead summary");
    expect(completion.content).toContain("What is the main problem you need to solve?");
  });

  it("summarizes a complete qualification before saving", async () => {
    const completion = await createChatCompletion("We need this this quarter.", {
      chatModel: null,
      conversationHistory: [
        { role: "assistant", content: "Reply with your team context, problem, desired outcome, and timing, and I can point you to the strongest fit." },
        { role: "user", content: "We're a B2B SaaS product team." },
        { role: "user", content: "We're struggling with prioritization and discovery." },
        { role: "user", content: "We want to build a clearer roadmap and better decisions." },
        { role: "user", content: "The stronger need is strategic advice." },
        { role: "user", content: "We need this this quarter." },
      ],
      qualificationTools: {
        leadRepository: new InMemoryLeadRepository(),
        followUpRepository: new InMemoryFollowUpRepository(),
        userId: "user-1",
        conversationId: "conversation-1",
      },
    });

    expect(completion.content).toContain("Qualification summary ready:");
    expect(completion.content).toContain("Support area: strategy");
    expect(completion.content).toContain("Reply with 'save qualification'");
  });

  it("saves a completed qualification when explicitly confirmed", async () => {
    const leadRepository = new InMemoryLeadRepository();
    const followUpRepository = new InMemoryFollowUpRepository();

    const completion = await createChatCompletion("save qualification", {
      chatModel: null,
      conversationHistory: [
        { role: "assistant", content: "Reply with your team context, problem, desired outcome, and timing, and I can point you to the strongest fit." },
        { role: "user", content: "We're a B2B SaaS product team." },
        { role: "user", content: "We're struggling with prioritization and discovery." },
        { role: "user", content: "We want to build a clearer roadmap and better decisions." },
        { role: "user", content: "The stronger need is strategic advice." },
        { role: "user", content: "We need this this quarter." },
        { role: "user", content: "save qualification" },
      ],
      qualificationTools: {
        leadRepository,
        followUpRepository,
        userId: "user-1",
        conversationId: "conversation-1",
      },
    });

    expect(completion.source).toEqual({ type: "tool", toolName: "lead_qualification" });
    expect(completion.content).toContain("Saved qualification:");
    expect(completion.content).toContain("Follow-up state: awaiting_response");
    await expect(leadRepository.listAll()).resolves.toHaveLength(1);
    await expect(followUpRepository.listAll()).resolves.toHaveLength(1);
  });

  it("asks for the next missing booking field after a booking handoff", async () => {
    const completion = await createChatCompletion("I want to book a consultation.", {
      chatModel: null,
      conversationHistory: [
        { role: "assistant", content: "If you want to move forward, I can collect a booking request here." },
        { role: "user", content: "I want to book a consultation." },
      ],
      bookingTools: {
        bookingIntakeRepository: new InMemoryBookingIntakeRepository(),
        leadRepository: new InMemoryLeadRepository(),
        followUpRepository: new InMemoryFollowUpRepository(),
        userId: "user-1",
        conversationId: "conversation-1",
      },
    });

    expect(completion.source).toEqual({ type: "tool", toolName: "booking_intake" });
    expect(completion.content).toContain("minimum booking details");
    expect(completion.content).toContain("Which service should this request focus on");
  });

  it("summarizes a complete booking request before saving", async () => {
    const completion = await createChatCompletion("Use founder@example.com.", {
      chatModel: null,
      conversationHistory: [
        { role: "assistant", content: "If you want to move forward, I can collect a booking request here." },
        { role: "user", content: "I want a strategy consultation." },
        { role: "user", content: "Let's do a consultation call." },
        { role: "user", content: "My name is Jean Paul." },
        { role: "user", content: "I'm available next week in the afternoons." },
        { role: "user", content: "Use founder@example.com." },
      ],
      bookingTools: {
        bookingIntakeRepository: new InMemoryBookingIntakeRepository(),
        leadRepository: new InMemoryLeadRepository(),
        followUpRepository: new InMemoryFollowUpRepository(),
        userId: "user-1",
        conversationId: "conversation-1",
      },
    });

    expect(completion.source).toEqual({ type: "tool", toolName: "booking_intake" });
    expect(completion.content).toContain("Booking request summary ready:");
    expect(completion.content).toContain("Service: strategy");
    expect(completion.content).toContain("Preferred next step: consultation call");
    expect(completion.content).toContain("submit booking request");
  });

  it("saves a completed booking request when explicitly confirmed", async () => {
    const leadRepository = new InMemoryLeadRepository([
      {
        leadId: "lead-1",
        conversationId: "conversation-1",
        userId: "user-1",
        organizationContext: "B2B SaaS team",
        problemStatement: "Prioritization is inconsistent",
        desiredOutcome: "A clearer roadmap",
        serviceCategory: "strategy",
        urgency: "this_month",
        status: "qualified",
        createdAt: "2026-01-01T00:00:00.000Z",
        updatedAt: "2026-01-01T00:00:00.000Z",
      },
    ]);
    const followUpRepository = new InMemoryFollowUpRepository();
    const bookingRepository = new InMemoryBookingIntakeRepository();

    const completion = await createChatCompletion("submit booking request", {
      chatModel: null,
      conversationHistory: [
        { role: "assistant", content: "If you want to move forward, I can collect a booking request here." },
        { role: "user", content: "I want a strategy consultation." },
        { role: "user", content: "Let's do a consultation call." },
        { role: "user", content: "My name is Jean Paul." },
        { role: "user", content: "I'm available next week in the afternoons." },
        { role: "user", content: "Use founder@example.com." },
        { role: "user", content: "submit booking request" },
      ],
      bookingTools: {
        bookingIntakeRepository: bookingRepository,
        leadRepository,
        followUpRepository,
        userId: "user-1",
        conversationId: "conversation-1",
      },
    });

    expect(completion.source).toEqual({ type: "tool", toolName: "booking_intake" });
    expect(completion.content).toContain("Saved booking request:");
    expect(completion.content).toContain("Follow-up state: awaiting_response");
    await expect(bookingRepository.listAll()).resolves.toHaveLength(1);
    await expect(followUpRepository.listAll()).resolves.toHaveLength(1);
  });
});