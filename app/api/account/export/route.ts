import { NextRequest, NextResponse } from "next/server";

import { exportAccountData } from "@/core/auth/application/use-cases/export-account-data";
import { CookieCurrentSessionProvider } from "@/core/auth/infrastructure/cookie-current-session";
import { getAuthRepository } from "@/core/auth/infrastructure/file-auth-repository";
import { getBookingIntakeRepository } from "@/core/booking/infrastructure/file-booking-intake-repository";
import { getConversationRepository } from "@/core/conversations/infrastructure/file-conversation-repository";
import { getFollowUpRepository } from "@/core/follow-up/infrastructure/file-follow-up-repository";
import { getLeadRepository } from "@/core/leads/infrastructure/file-lead-repository";

export const runtime = "nodejs";

export async function GET(request: NextRequest) {
  const authRepository = getAuthRepository();
  const session = await new CookieCurrentSessionProvider(request, authRepository).getCurrentSession();

  if (!session.isAuthenticated) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  const payload = await exportAccountData(session.userId, {
    authRepository,
    conversationRepository: getConversationRepository(),
    leadRepository: getLeadRepository(),
    bookingIntakeRepository: getBookingIntakeRepository(),
    followUpRepository: getFollowUpRepository(),
  });

  if (!payload) {
    return NextResponse.json({ error: "Account not found." }, { status: 404 });
  }

  return NextResponse.json(payload, {
    headers: {
      "Content-Disposition": `attachment; filename="ai-chatbot-account-export-${payload.user.userId}.json"`,
    },
  });
}