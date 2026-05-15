import { transitionFollowUpState } from "@/core/follow-up/domain/follow-up";
import type { BookingIntakeRepository } from "@/core/booking/application/ports/booking-intake-repository";
import type { LeadRepository } from "@/core/leads/application/ports/lead-repository";

import type { FollowUpRepository } from "../ports/follow-up-repository";

export async function closeUserFollowUp(
  followUpId: string,
  userId: string,
  followUpRepository: FollowUpRepository,
  leadRepository: LeadRepository,
  bookingIntakeRepository: BookingIntakeRepository,
): Promise<boolean> {
  const followUp = await followUpRepository.getById(followUpId);

  if (!followUp) {
    return false;
  }

  const [lead, intake] = await Promise.all([
    followUp.leadId ? leadRepository.getById(followUp.leadId) : Promise.resolve(null),
    followUp.intakeId ? bookingIntakeRepository.getById(followUp.intakeId) : Promise.resolve(null),
  ]);

  const ownsLead = Boolean(lead && lead.userId === userId);
  const ownsIntake = Boolean(intake && intake.userId === userId);

  if (!ownsLead && !ownsIntake) {
    return false;
  }

  if (followUp.state === "closed") {
    return true;
  }

  const closed = transitionFollowUpState(followUp, "closed");
  await followUpRepository.save(closed);
  return true;
}