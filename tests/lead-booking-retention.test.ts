import { describe, expect, it } from "vitest";

import type { BookingIntakeRepository } from "@/core/booking/application/ports/booking-intake-repository";
import { deleteBookingIntake } from "@/core/booking/application/use-cases/delete-booking-intake";
import { createBookingIntakeRecord, type BookingIntakeRecord } from "@/core/booking/domain/booking-intake";
import type { FollowUpRepository } from "@/core/follow-up/application/ports/follow-up-repository";
import { createFollowUpRecord, type FollowUpRecord } from "@/core/follow-up/domain/follow-up";
import type { LeadRepository } from "@/core/leads/application/ports/lead-repository";
import { deleteLead } from "@/core/leads/application/use-cases/delete-lead";
import { createLeadQualificationRecord, type LeadQualificationRecord } from "@/core/leads/domain/lead";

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

describe("lead and booking retention", () => {
  it("allows a signed-in user to delete their own lead and linked follow-up", async () => {
    const lead = createLeadQualificationRecord({
      userId: "user-1",
      organizationContext: "B2B SaaS",
      problemStatement: "Weak prioritization",
      desiredOutcome: "Clearer roadmap",
      serviceCategory: "strategy",
      urgency: "this_quarter",
    });
    const leadRepository = new InMemoryLeadRepository([lead]);
    const followUp = createFollowUpRecord({ leadId: lead.leadId, state: "awaiting_response" });
    const followUpRepository = new InMemoryFollowUpRepository([followUp]);

    await expect(deleteLead(lead.leadId, "user-1", leadRepository, followUpRepository)).resolves.toBe(true);
    await expect(leadRepository.getById(lead.leadId)).resolves.toBeNull();
    await expect(followUpRepository.getByLeadId(lead.leadId)).resolves.toBeNull();
  });

  it("allows a signed-in user to delete their own booking request and linked follow-up", async () => {
    const intake = createBookingIntakeRecord({
      userId: "user-1",
      contactEmail: "user@example.com",
      requestedService: "training",
      preferredNextStep: "consultation_call",
    });
    const bookingRepository = new InMemoryBookingRepository([intake]);
    const followUp = createFollowUpRecord({ intakeId: intake.intakeId, leadId: null, state: "awaiting_response" });
    const followUpRepository = new InMemoryFollowUpRepository([followUp]);

    await expect(deleteBookingIntake(intake.intakeId, "user-1", bookingRepository, followUpRepository)).resolves.toBe(true);
    await expect(bookingRepository.getById(intake.intakeId)).resolves.toBeNull();
    await expect(followUpRepository.getByIntakeId(intake.intakeId)).resolves.toBeNull();
  });

  it("does not allow a user to delete another user's lead or booking request", async () => {
    const lead = createLeadQualificationRecord({
      userId: "owner-1",
      organizationContext: "Consultancy",
      problemStatement: "Lead triage",
      desiredOutcome: "Cleaner qualification",
      serviceCategory: "training",
      urgency: "this_month",
    });
    const intake = createBookingIntakeRecord({
      userId: "owner-1",
      contactEmail: "owner@example.com",
      requestedService: "strategy",
      preferredNextStep: "project_discussion",
    });
    const leadRepository = new InMemoryLeadRepository([lead]);
    const bookingRepository = new InMemoryBookingRepository([intake]);
    const followUpRepository = new InMemoryFollowUpRepository([]);

    await expect(deleteLead(lead.leadId, "user-2", leadRepository, followUpRepository)).resolves.toBe(false);
    await expect(deleteBookingIntake(intake.intakeId, "user-2", bookingRepository, followUpRepository)).resolves.toBe(false);
  });
});