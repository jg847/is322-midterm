import {
  buildBookingIntakeSummary,
  createBookingIntakeRecord,
  type BookingIntakeInput,
  type BookingIntakeRecord,
  type BookingPreferredNextStep,
  type BookingRequestedService,
} from "@/core/booking/domain/booking-intake";
import type { FollowUpRepository } from "@/core/follow-up/application/ports/follow-up-repository";
import type { FollowUpRecord } from "@/core/follow-up/domain/follow-up";
import { createFollowUpForIntake } from "@/core/follow-up/application/use-cases/create-follow-up-for-intake";

import type { BookingIntakeRepository } from "../ports/booking-intake-repository";

export type SubmitBookingIntakeInput = {
  leadId?: string | null;
  conversationId?: string | null;
  userId?: string | null;
  contactName?: string | null;
  contactEmail: string;
  requestedService: BookingRequestedService;
  preferredNextStep: BookingPreferredNextStep;
  availabilityNotes?: string | null;
};

export type SubmitBookingIntakeResult = {
  intake: BookingIntakeRecord;
  message: string;
  followUp: FollowUpRecord;
};

function requireText(value: string, label: string): string {
  const normalized = value.trim();

  if (!normalized) {
    throw new Error(`${label} is required.`);
  }

  return normalized;
}

function assertValidEmail(email: string) {
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new Error("A valid contact email is required.");
  }
}

export async function submitBookingIntake(
  input: SubmitBookingIntakeInput,
  bookingIntakeRepository: BookingIntakeRepository,
  followUpRepository: FollowUpRepository,
): Promise<SubmitBookingIntakeResult> {
  const normalizedEmail = requireText(input.contactEmail, "Contact email").toLowerCase();
  assertValidEmail(normalizedEmail);

  const normalizedInput: BookingIntakeInput = {
    leadId: input.leadId ?? null,
    conversationId: input.conversationId ?? null,
    userId: input.userId ?? null,
    contactName: input.contactName ?? null,
    contactEmail: normalizedEmail,
    requestedService: input.requestedService,
    preferredNextStep: input.preferredNextStep,
    availabilityNotes: input.availabilityNotes ?? null,
  };

  const intake = createBookingIntakeRecord(normalizedInput);
  await bookingIntakeRepository.save(intake);
  const followUp = await createFollowUpForIntake(intake.intakeId, intake.leadId, followUpRepository);

  return {
    intake,
    message: buildBookingIntakeSummary(intake),
    followUp,
  };
}