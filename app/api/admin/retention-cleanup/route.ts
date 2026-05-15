import { NextRequest, NextResponse } from "next/server";

import { CookieCurrentSessionProvider } from "@/core/auth/infrastructure/cookie-current-session";
import { getAuthRepository } from "@/core/auth/infrastructure/file-auth-repository";
import { getBookingIntakeRepository } from "@/core/booking/infrastructure/file-booking-intake-repository";
import { getConversationRepository } from "@/core/conversations/infrastructure/file-conversation-repository";
import { getFollowUpRepository } from "@/core/follow-up/infrastructure/file-follow-up-repository";
import { getLeadRepository } from "@/core/leads/infrastructure/file-lead-repository";
import { runRetentionCleanup } from "@/core/trust/application/use-cases/run-retention-cleanup";
import { resolveRetentionPolicy } from "@/core/trust/domain/retention-policy";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  const session = await new CookieCurrentSessionProvider(request, getAuthRepository()).getCurrentSession();

  if (session.role !== "owner_admin") {
    return NextResponse.json({ error: "Owner/admin access required." }, { status: 403 });
  }

  const result = await runRetentionCleanup(resolveRetentionPolicy(), {
    conversationRepository: getConversationRepository(),
    leadRepository: getLeadRepository(),
    bookingIntakeRepository: getBookingIntakeRepository(),
    followUpRepository: getFollowUpRepository(),
  });

  return NextResponse.json({ result });
}