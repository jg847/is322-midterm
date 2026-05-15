import type { BookingIntakeRepository } from "@/core/booking/application/ports/booking-intake-repository";
import {
  transitionBookingIntakeStatus,
  type BookingIntakeRecord,
  type BookingIntakeStatus,
} from "@/core/booking/domain/booking-intake";

export async function updateBookingIntakeStatus(
  intakeId: string,
  status: BookingIntakeStatus,
  bookingIntakeRepository: BookingIntakeRepository,
): Promise<BookingIntakeRecord> {
  const current = await bookingIntakeRepository.getById(intakeId);

  if (!current) {
    throw new Error("Booking intake record was not found.");
  }

  const updated = transitionBookingIntakeStatus(current, status);
  await bookingIntakeRepository.save(updated);

  return updated;
}