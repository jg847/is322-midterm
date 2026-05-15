import { createFollowUpRecord, transitionFollowUpState, type FollowUpRecord } from "@/core/follow-up/domain/follow-up";

import type { FollowUpRepository } from "../ports/follow-up-repository";

export async function createFollowUpForLead(
  leadId: string,
  followUpRepository: FollowUpRepository,
): Promise<FollowUpRecord> {
  const existing = (await followUpRepository.listAll()).find(
    (record) => record.leadId === leadId && record.intakeId === null,
  );

  if (existing) {
    return existing;
  }

  let record = createFollowUpRecord({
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