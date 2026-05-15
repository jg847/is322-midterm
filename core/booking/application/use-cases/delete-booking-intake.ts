import type { FollowUpRepository } from "@/core/follow-up/application/ports/follow-up-repository";

import type { BookingIntakeRepository } from "../ports/booking-intake-repository";

export async function deleteBookingIntake(
  intakeId: string,
  userId: string,
  bookingIntakeRepository: BookingIntakeRepository,
  followUpRepository: FollowUpRepository,
): Promise<boolean> {
  const intake = await bookingIntakeRepository.getById(intakeId);

  if (!intake || intake.userId !== userId) {
    return false;
  }

  const followUp = await followUpRepository.getByIntakeId(intakeId);

  await bookingIntakeRepository.delete(intakeId);

  if (followUp) {
    await followUpRepository.delete(followUp.followUpId);
  }

  return true;
}