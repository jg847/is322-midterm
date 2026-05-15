import { createFollowUpRecord, transitionFollowUpState, type FollowUpRecord } from "@/core/follow-up/domain/follow-up";

import type { FollowUpRepository } from "../ports/follow-up-repository";

export async function createFollowUpForIntake(
  intakeId: string,
  leadId: string | null,
  followUpRepository: FollowUpRepository,
): Promise<FollowUpRecord> {
  const existing = await followUpRepository.getByIntakeId(intakeId);

  if (existing) {
    return existing;
  }

  let record = createFollowUpRecord({
    intakeId,
    leadId,
    state: "submitted",
    ownerActionRequired: true,
  });

  record = transitionFollowUpState(record, "validated");
  record = transitionFollowUpState(record, "owner_notified");
  record = transitionFollowUpState(record, "awaiting_response");

  await followUpRepository.save(record);

  return record;
}