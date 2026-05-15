import { NextRequest, NextResponse } from "next/server";

import { CookieCurrentSessionProvider } from "@/core/auth/infrastructure/cookie-current-session";
import { getAuthRepository } from "@/core/auth/infrastructure/file-auth-repository";
import { getBookingIntakeRepository } from "@/core/booking/infrastructure/file-booking-intake-repository";
import { getFollowUpRepository } from "@/core/follow-up/infrastructure/file-follow-up-repository";
import { listUserFollowUps } from "@/core/follow-up/application/use-cases/list-user-follow-ups";
import { getLeadRepository } from "@/core/leads/infrastructure/file-lead-repository";

export const runtime = "nodejs";

export async function GET(request: NextRequest) {
  const session = await new CookieCurrentSessionProvider(request, getAuthRepository()).getCurrentSession();

  if (!session.isAuthenticated) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  const followUps = await listUserFollowUps(
    session.userId,
    getFollowUpRepository(),
    getLeadRepository(),
    getBookingIntakeRepository(),
  );

  return NextResponse.json({ followUps });
}