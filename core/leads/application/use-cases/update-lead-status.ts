import type { LeadRepository } from "@/core/leads/application/ports/lead-repository";
import { transitionLeadStatus, type LeadQualificationRecord, type LeadStatus } from "@/core/leads/domain/lead";

export async function updateLeadStatus(
  leadId: string,
  status: LeadStatus,
  leadRepository: LeadRepository,
): Promise<LeadQualificationRecord> {
  const current = await leadRepository.getById(leadId);

  if (!current) {
    throw new Error("Lead record was not found.");
  }

  const updated = transitionLeadStatus(current, status);
  await leadRepository.save(updated);

  return updated;
}