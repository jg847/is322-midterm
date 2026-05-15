import { NextRequest, NextResponse } from "next/server";

import { CookieCurrentSessionProvider } from "@/core/auth/infrastructure/cookie-current-session";
import { getAuthRepository } from "@/core/auth/infrastructure/file-auth-repository";
import { getAdminDashboardSummary } from "@/core/admin/application/use-cases/get-admin-dashboard-summary";
import { getLeadRepository } from "@/core/leads/infrastructure/file-lead-repository";
import { getBookingIntakeRepository } from "@/core/booking/infrastructure/file-booking-intake-repository";
import { getConversationRepository } from "@/core/conversations/infrastructure/file-conversation-repository";
import { getFollowUpRepository } from "@/core/follow-up/infrastructure/file-follow-up-repository";

export const runtime = "nodejs";

export async function GET(request: NextRequest) {
  const authRepository = getAuthRepository();
  const session = await new CookieCurrentSessionProvider(request, authRepository).getCurrentSession();

  if (session.role !== "owner_admin") {
    return NextResponse.json({ error: "Owner/admin access required." }, { status: 403 });
  }

  const dashboard = await getAdminDashboardSummary(
    authRepository,
    getLeadRepository(),
    getBookingIntakeRepository(),
    getConversationRepository(),
    getFollowUpRepository(),
  );

  return NextResponse.json(dashboard);
}