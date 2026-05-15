import type { FollowUpRepository } from "@/core/follow-up/application/ports/follow-up-repository";

import type { LeadRepository } from "../ports/lead-repository";

export async function deleteLead(
  leadId: string,
  userId: string,
  leadRepository: LeadRepository,
  followUpRepository: FollowUpRepository,
): Promise<boolean> {
  const lead = await leadRepository.getById(leadId);

  if (!lead || lead.userId !== userId) {
    return false;
  }

  const followUp = await followUpRepository.getByLeadId(leadId);

  await leadRepository.delete(leadId);

  if (followUp) {
    await followUpRepository.delete(followUp.followUpId);
  }

  return true;
}