import type { FollowUpRepository } from "@/core/follow-up/application/ports/follow-up-repository";
import type { FollowUpRecord } from "@/core/follow-up/domain/follow-up";

export async function listFollowUps(followUpRepository: FollowUpRepository): Promise<FollowUpRecord[]> {
  return followUpRepository.listAll();
}