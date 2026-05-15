import type { BookingIntakeRepository } from "@/core/booking/application/ports/booking-intake-repository";
import type { FollowUpRepository } from "@/core/follow-up/application/ports/follow-up-repository";
import type { LeadRepository } from "@/core/leads/application/ports/lead-repository";

export type UserFollowUpView = {
  followUpId: string;
  leadId: string | null;
  intakeId: string | null;
  state: string;
  ownerActionRequired: boolean;
  updatedAt: string;
  sourceType: "lead" | "booking";
  label: string;
};

export async function listUserFollowUps(
  userId: string,
  followUpRepository: FollowUpRepository,
  leadRepository: LeadRepository,
  bookingIntakeRepository: BookingIntakeRepository,
): Promise<UserFollowUpView[]> {
  const [followUps, userLeads, bookingIntakes] = await Promise.all([
    followUpRepository.listAll(),
    leadRepository.listByUserId(userId),
    bookingIntakeRepository.listAll(),
  ]);

  const leadsById = new Map(userLeads.map((lead) => [lead.leadId, lead]));
  const bookingsById = new Map(
    bookingIntakes.filter((intake) => intake.userId === userId).map((intake) => [intake.intakeId, intake]),
  );

  const userFollowUps: UserFollowUpView[] = [];

  for (const followUp of followUps) {
      const lead = followUp.leadId ? leadsById.get(followUp.leadId) ?? null : null;
      const intake = followUp.intakeId ? bookingsById.get(followUp.intakeId) ?? null : null;

      if (!lead && !intake) {
        continue;
      }

      if (intake) {
        userFollowUps.push({
          followUpId: followUp.followUpId,
          leadId: followUp.leadId,
          intakeId: followUp.intakeId,
          state: followUp.state,
          ownerActionRequired: followUp.ownerActionRequired,
          updatedAt: followUp.updatedAt,
          sourceType: "booking",
          label: `${intake.requestedService} request · ${intake.preferredNextStep.replace(/_/g, " ")}`,
        });

        continue;
      }

      userFollowUps.push({
        followUpId: followUp.followUpId,
        leadId: followUp.leadId,
        intakeId: followUp.intakeId,
        state: followUp.state,
        ownerActionRequired: followUp.ownerActionRequired,
        updatedAt: followUp.updatedAt,
        sourceType: "lead",
        label: `${lead?.serviceCategory ?? "lead"} qualification · ${lead?.problemStatement ?? ""}`,
      });
  }

  return userFollowUps.sort((left, right) => right.updatedAt.localeCompare(left.updatedAt));
}