import type { BookingIntakeRepository } from "@/core/booking/application/ports/booking-intake-repository";
import type { ConversationRepository } from "@/core/conversations/application/ports/conversation-repository";
import type { FollowUpRepository } from "@/core/follow-up/application/ports/follow-up-repository";
import type { LeadRepository } from "@/core/leads/application/ports/lead-repository";
import type { RetentionPolicy } from "@/core/trust/domain/retention-policy";

export type RetentionCleanupDependencies = {
  conversationRepository: ConversationRepository;
  leadRepository: LeadRepository;
  bookingIntakeRepository: BookingIntakeRepository;
  followUpRepository: FollowUpRepository;
};

export type RetentionCleanupResult = {
  deletedConversations: number;
  deletedLeads: number;
  deletedBookingIntakes: number;
  deletedFollowUps: number;
  policy: RetentionPolicy;
  runAt: string;
};

function subtractDays(now: Date, days: number): number {
  return now.getTime() - days * 24 * 60 * 60 * 1000;
}

function isOlderThan(timestamp: string, cutoffMs: number): boolean {
  const parsed = Date.parse(timestamp);

  if (Number.isNaN(parsed)) {
    return false;
  }

  return parsed < cutoffMs;
}

export async function runRetentionCleanup(
  policy: RetentionPolicy,
  dependencies: RetentionCleanupDependencies,
  now: Date = new Date(),
): Promise<RetentionCleanupResult> {
  const conversationCutoffMs = subtractDays(now, policy.conversationMaxAgeDays);
  const leadCutoffMs = subtractDays(now, policy.closedLeadMaxAgeDays);
  const bookingCutoffMs = subtractDays(now, policy.closedBookingMaxAgeDays);
  const followUpCutoffMs = subtractDays(now, policy.closedFollowUpMaxAgeDays);

  const [conversations, leads, bookingIntakes, followUps] = await Promise.all([
    dependencies.conversationRepository.listAll(),
    dependencies.leadRepository.listAll(),
    dependencies.bookingIntakeRepository.listAll(),
    dependencies.followUpRepository.listAll(),
  ]);

  let deletedConversations = 0;
  let deletedLeads = 0;
  let deletedBookingIntakes = 0;
  const followUpIdsToDelete = new Set<string>();

  for (const conversation of conversations) {
    if (isOlderThan(conversation.updatedAt, conversationCutoffMs)) {
      await dependencies.conversationRepository.delete(conversation.conversationId);
      deletedConversations += 1;
    }
  }

  for (const lead of leads) {
    if (lead.status === "closed" && isOlderThan(lead.updatedAt, leadCutoffMs)) {
      const linkedFollowUp = followUps.find((record) => record.leadId === lead.leadId);

      await dependencies.leadRepository.delete(lead.leadId);
      deletedLeads += 1;

      if (linkedFollowUp) {
        followUpIdsToDelete.add(linkedFollowUp.followUpId);
      }
    }
  }

  for (const intake of bookingIntakes) {
    if (intake.status === "closed" && isOlderThan(intake.updatedAt, bookingCutoffMs)) {
      const linkedFollowUp = followUps.find((record) => record.intakeId === intake.intakeId);

      await dependencies.bookingIntakeRepository.delete(intake.intakeId);
      deletedBookingIntakes += 1;

      if (linkedFollowUp) {
        followUpIdsToDelete.add(linkedFollowUp.followUpId);
      }
    }
  }

  for (const followUp of followUps) {
    if (followUp.state === "closed" && isOlderThan(followUp.updatedAt, followUpCutoffMs)) {
      followUpIdsToDelete.add(followUp.followUpId);
    }
  }

  for (const followUpId of followUpIdsToDelete) {
    await dependencies.followUpRepository.delete(followUpId);
  }

  return {
    deletedConversations,
    deletedLeads,
    deletedBookingIntakes,
    deletedFollowUps: followUpIdsToDelete.size,
    policy,
    runAt: now.toISOString(),
  };
}