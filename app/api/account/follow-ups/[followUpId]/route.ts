import { NextRequest, NextResponse } from "next/server";

import { CookieCurrentSessionProvider } from "@/core/auth/infrastructure/cookie-current-session";
import { getAuthRepository } from "@/core/auth/infrastructure/file-auth-repository";
import { getBookingIntakeRepository } from "@/core/booking/infrastructure/file-booking-intake-repository";
import { closeUserFollowUp } from "@/core/follow-up/application/use-cases/close-user-follow-up";
import { getFollowUpRepository } from "@/core/follow-up/infrastructure/file-follow-up-repository";
import { getLeadRepository } from "@/core/leads/infrastructure/file-lead-repository";

export const runtime = "nodejs";

export async function PATCH(request: NextRequest, context: { params: Promise<{ followUpId: string }> }) {
  const session = await new CookieCurrentSessionProvider(request, getAuthRepository()).getCurrentSession();

  if (!session.isAuthenticated) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  const body = (await request.json()) as { state?: string };

  if (body.state !== "closed") {
    return NextResponse.json({ error: "Only closing a follow-up is supported." }, { status: 400 });
  }

  const { followUpId } = await context.params;
  const closed = await closeUserFollowUp(
    followUpId,
    session.userId,
    getFollowUpRepository(),
    getLeadRepository(),
    getBookingIntakeRepository(),
  );

  if (!closed) {
    return NextResponse.json({ error: "Follow-up not found." }, { status: 404 });
  }

  return NextResponse.json({ closed: true, followUpId });
}