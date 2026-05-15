import type { BookingIntakeRecord } from "@/core/booking/domain/booking-intake";

export interface BookingIntakeRepository {
  save(record: BookingIntakeRecord): Promise<void>;
  getById(intakeId: string): Promise<BookingIntakeRecord | null>;
  listAll(): Promise<BookingIntakeRecord[]>;
  delete(intakeId: string): Promise<void>;
}