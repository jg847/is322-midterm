export type LeadServiceCategory = "training" | "strategy" | "development";
export type LeadUrgency = "asap" | "this_month" | "this_quarter" | "exploring";
export type LeadStatus = "draft" | "qualified" | "closed";

export type LeadQualificationRecord = {
  leadId: string;
  conversationId: string | null;
  userId: string | null;
  organizationContext: string;
  problemStatement: string;
  desiredOutcome: string;
  serviceCategory: LeadServiceCategory;
  urgency: LeadUrgency;
  status: LeadStatus;
  createdAt: string;
  updatedAt: string;
};

export type LeadSubmissionInput = {
  conversationId?: string | null;
  userId?: string | null;
  organizationContext: string;
  problemStatement: string;
  desiredOutcome: string;
  serviceCategory: LeadServiceCategory;
  urgency: LeadUrgency;
};

function nowIso(now: Date = new Date()): string {
  return now.toISOString();
}

const allowedLeadTransitions: Record<LeadStatus, LeadStatus[]> = {
  draft: ["qualified", "closed"],
  qualified: ["closed"],
  closed: [],
};

export function buildLeadSummary(record: LeadQualificationRecord): string {
  return `Qualified lead for ${record.serviceCategory} support focused on ${record.problemStatement.toLowerCase()}.`;
}

export function createLeadQualificationRecord(
  input: LeadSubmissionInput,
  now: Date = new Date(),
): LeadQualificationRecord {
  const timestamp = nowIso(now);

  return {
    leadId: crypto.randomUUID(),
    conversationId: input.conversationId ?? null,
    userId: input.userId ?? null,
    organizationContext: input.organizationContext.trim(),
    problemStatement: input.problemStatement.trim(),
    desiredOutcome: input.desiredOutcome.trim(),
    serviceCategory: input.serviceCategory,
    urgency: input.urgency,
    status: "qualified",
    createdAt: timestamp,
    updatedAt: timestamp,
  };
}

export function transitionLeadStatus(
  record: LeadQualificationRecord,
  nextStatus: LeadStatus,
  now: Date = new Date(),
): LeadQualificationRecord {
  if (record.status === nextStatus) {
    return record;
  }

  if (!allowedLeadTransitions[record.status].includes(nextStatus)) {
    throw new Error(`Cannot transition lead from ${record.status} to ${nextStatus}.`);
  }

  return {
    ...record,
    status: nextStatus,
    updatedAt: nowIso(now),
  };
}