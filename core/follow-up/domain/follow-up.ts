export type FollowUpState = "submitted" | "validated" | "owner_notified" | "awaiting_response" | "closed";

export type FollowUpRecord = {
  followUpId: string;
  leadId: string | null;
  intakeId: string | null;
  state: FollowUpState;
  ownerActionRequired: boolean;
  lastActionAt: string;
  createdAt: string;
  updatedAt: string;
};

function nowIso(now: Date = new Date()): string {
  return now.toISOString();
}

export function createFollowUpRecord(input: {
  leadId?: string | null;
  intakeId?: string | null;
  state?: FollowUpState;
  ownerActionRequired?: boolean;
}): FollowUpRecord {
  const timestamp = nowIso();

  return {
    followUpId: crypto.randomUUID(),
    leadId: input.leadId ?? null,
    intakeId: input.intakeId ?? null,
    state: input.state ?? "submitted",
    ownerActionRequired: input.ownerActionRequired ?? true,
    lastActionAt: timestamp,
    createdAt: timestamp,
    updatedAt: timestamp,
  };
}

export function transitionFollowUpState(record: FollowUpRecord, state: FollowUpState): FollowUpRecord {
  const allowedTransitions: Record<FollowUpState, FollowUpState[]> = {
    submitted: ["validated", "closed"],
    validated: ["owner_notified", "closed"],
    owner_notified: ["awaiting_response", "closed"],
    awaiting_response: ["closed"],
    closed: [],
  };

  if (record.state !== state && !allowedTransitions[record.state].includes(state)) {
    throw new Error(`Invalid follow-up transition from ${record.state} to ${state}.`);
  }

  const timestamp = nowIso();

  return {
    ...record,
    state,
    ownerActionRequired: state !== "closed",
    lastActionAt: timestamp,
    updatedAt: timestamp,
  };
}