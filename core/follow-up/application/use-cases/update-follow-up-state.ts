import type { FollowUpRepository } from "@/core/follow-up/application/ports/follow-up-repository";
import { transitionFollowUpState, type FollowUpRecord, type FollowUpState } from "@/core/follow-up/domain/follow-up";

export async function updateFollowUpState(
  followUpId: string,
  state: FollowUpState,
  followUpRepository: FollowUpRepository,
): Promise<FollowUpRecord> {
  const current = await followUpRepository.getById(followUpId);

  if (!current) {
    throw new Error("Follow-up record was not found.");
  }

  const updated = transitionFollowUpState(current, state);
  await followUpRepository.save(updated);

  return updated;
}