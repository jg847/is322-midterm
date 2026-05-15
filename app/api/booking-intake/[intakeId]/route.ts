import { NextRequest, NextResponse } from "next/server";

import { CookieCurrentSessionProvider } from "@/core/auth/infrastructure/cookie-current-session";
import { getAuthRepository } from "@/core/auth/infrastructure/file-auth-repository";
import { deleteBookingIntake } from "@/core/booking/application/use-cases/delete-booking-intake";
import { updateBookingIntakeStatus } from "@/core/booking/application/use-cases/update-booking-intake-status";
import { getBookingIntakeRepository } from "@/core/booking/infrastructure/file-booking-intake-repository";
import type { BookingIntakeStatus } from "@/core/booking/domain/booking-intake";
import { getFollowUpRepository } from "@/core/follow-up/infrastructure/file-follow-up-repository";

export const runtime = "nodejs";

const validStatuses: BookingIntakeStatus[] = ["submitted", "invalid", "pending_review", "confirmed", "closed"];

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ intakeId: string }> },
) {
  const authRepository = getAuthRepository();
  const session = await new CookieCurrentSessionProvider(request, authRepository).getCurrentSession();

  if (session.role !== "owner_admin") {
    return NextResponse.json({ error: "Owner/admin access required." }, { status: 403 });
  }

  const body = (await request.json()) as { status?: string };

  if (!body.status || !validStatuses.includes(body.status as BookingIntakeStatus)) {
    return NextResponse.json({ error: "A valid booking intake status is required." }, { status: 400 });
  }

  const { intakeId } = await context.params;

  try {
    const intake = await updateBookingIntakeStatus(
      intakeId,
      body.status as BookingIntakeStatus,
      getBookingIntakeRepository(),
    );
    return NextResponse.json({ intake });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to update booking intake status.";
    const status = message === "Booking intake record was not found." ? 404 : 400;
    return NextResponse.json({ error: message }, { status });
  }
}

export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ intakeId: string }> },
) {
  const authRepository = getAuthRepository();
  const session = await new CookieCurrentSessionProvider(request, authRepository).getCurrentSession();

  if (!session.isAuthenticated) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  const { intakeId } = await context.params;
  const deleted = await deleteBookingIntake(intakeId, session.userId, getBookingIntakeRepository(), getFollowUpRepository());

  if (!deleted) {
    return NextResponse.json({ error: "Booking request not found." }, { status: 404 });
  }

  return NextResponse.json({ deleted: true, intakeId });
}