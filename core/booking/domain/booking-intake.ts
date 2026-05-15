export type BookingRequestedService = "training" | "strategy" | "development";
export type BookingPreferredNextStep =
  | "consultation_call"
  | "project_discussion"
  | "training_follow_up"
  | "email_follow_up";
export type BookingIntakeStatus = "submitted" | "invalid" | "pending_review" | "confirmed" | "closed";

export type BookingIntakeRecord = {
  intakeId: string;
  leadId: string | null;
  conversationId: string | null;
  userId: string | null;
  contactName: string | null;
  contactEmail: string;
  requestedService: BookingRequestedService;
  preferredNextStep: BookingPreferredNextStep;
  availabilityNotes: string | null;
  status: BookingIntakeStatus;
  createdAt: string;
  updatedAt: string;
};

export type BookingIntakeInput = {
  leadId?: string | null;
  conversationId?: string | null;
  userId?: string | null;
  contactName?: string | null;
  contactEmail: string;
  requestedService: BookingRequestedService;
  preferredNextStep: BookingPreferredNextStep;
  availabilityNotes?: string | null;
};

function nowIso(now: Date = new Date()): string {
  return now.toISOString();
}

const allowedBookingTransitions: Record<BookingIntakeStatus, BookingIntakeStatus[]> = {
  submitted: ["pending_review", "invalid", "closed"],
  invalid: ["pending_review", "closed"],
  pending_review: ["confirmed", "invalid", "closed"],
  confirmed: ["closed"],
  closed: [],
};

export function createBookingIntakeRecord(
  input: BookingIntakeInput,
  now: Date = new Date(),
): BookingIntakeRecord {
  const timestamp = nowIso(now);

  return {
    intakeId: crypto.randomUUID(),
    leadId: input.leadId ?? null,
    conversationId: input.conversationId ?? null,
    userId: input.userId ?? null,
    contactName: input.contactName?.trim() || null,
    contactEmail: input.contactEmail.trim().toLowerCase(),
    requestedService: input.requestedService,
    preferredNextStep: input.preferredNextStep,
    availabilityNotes: input.availabilityNotes?.trim() || null,
    status: "submitted",
    createdAt: timestamp,
    updatedAt: timestamp,
  };
}

export function buildBookingIntakeSummary(record: BookingIntakeRecord): string {
  return `Your ${record.requestedService} request has been submitted for ${record.preferredNextStep.replace(/_/g, " ")}.`;
}

export function transitionBookingIntakeStatus(
  record: BookingIntakeRecord,
  nextStatus: BookingIntakeStatus,
  now: Date = new Date(),
): BookingIntakeRecord {
  if (record.status === nextStatus) {
    return record;
  }

  if (!allowedBookingTransitions[record.status].includes(nextStatus)) {
    throw new Error(`Cannot transition booking intake from ${record.status} to ${nextStatus}.`);
  }

  return {
    ...record,
    status: nextStatus,
    updatedAt: nowIso(now),
  };
}