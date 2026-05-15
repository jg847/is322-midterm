import {
  buildLeadSummary,
  createLeadQualificationRecord,
  type LeadQualificationRecord,
  type LeadServiceCategory,
  type LeadSubmissionInput,
  type LeadUrgency,
} from "@/core/leads/domain/lead";
import type { FollowUpRepository } from "@/core/follow-up/application/ports/follow-up-repository";
import type { FollowUpRecord } from "@/core/follow-up/domain/follow-up";
import { createFollowUpForLead } from "@/core/follow-up/application/use-cases/create-follow-up-for-lead";

import type { LeadRepository } from "../ports/lead-repository";

export type SubmitLeadQualificationInput = {
  conversationId?: string | null;
  userId?: string | null;
  organizationContext: string;
  problemStatement: string;
  desiredOutcome: string;
  serviceCategory: LeadServiceCategory;
  urgency: LeadUrgency;
};

export type SubmitLeadQualificationResult = {
  lead: LeadQualificationRecord;
  summary: string;
  followUp: FollowUpRecord;
};

function requireText(value: string, label: string): string {
  const normalized = value.trim();

  if (!normalized) {
    throw new Error(`${label} is required.`);
  }

  return normalized;
}

export async function submitLeadQualification(
  input: SubmitLeadQualificationInput,
  leadRepository: LeadRepository,
  followUpRepository: FollowUpRepository,
): Promise<SubmitLeadQualificationResult> {
  const normalizedInput: LeadSubmissionInput = {
    conversationId: input.conversationId ?? null,
    userId: input.userId ?? null,
    organizationContext: requireText(input.organizationContext, "Organization context"),
    problemStatement: requireText(input.problemStatement, "Problem statement"),
    desiredOutcome: requireText(input.desiredOutcome, "Desired outcome"),
    serviceCategory: input.serviceCategory,
    urgency: input.urgency,
  };

  const lead = createLeadQualificationRecord(normalizedInput);
  await leadRepository.save(lead);
  const followUp = await createFollowUpForLead(lead.leadId, followUpRepository);

  return {
    lead,
    summary: buildLeadSummary(lead),
    followUp,
  };
}