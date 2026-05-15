import { NextRequest, NextResponse } from "next/server";

import { deleteAccountData } from "@/core/auth/application/use-cases/delete-account-data";
import { CookieCurrentSessionProvider } from "@/core/auth/infrastructure/cookie-current-session";
import { getAuthRepository } from "@/core/auth/infrastructure/file-auth-repository";
import { getBookingIntakeRepository } from "@/core/booking/infrastructure/file-booking-intake-repository";
import { getConversationRepository } from "@/core/conversations/infrastructure/file-conversation-repository";
import { getFollowUpRepository } from "@/core/follow-up/infrastructure/file-follow-up-repository";
import { getLeadRepository } from "@/core/leads/infrastructure/file-lead-repository";

export const runtime = "nodejs";

export async function DELETE(request: NextRequest, context: { params: Promise<{ userId: string }> }) {
  const authRepository = getAuthRepository();
  const session = await new CookieCurrentSessionProvider(request, authRepository).getCurrentSession();

  if (session.role !== "owner_admin") {
    return NextResponse.json({ error: "Owner/admin access required." }, { status: 403 });
  }

  const { userId } = await context.params;

  if (userId === session.userId) {
    return NextResponse.json({ error: "Owner/admin users cannot delete their own account from the dashboard." }, { status: 400 });
  }

  try {
    const result = await deleteAccountData(userId, {
      authRepository,
      conversationRepository: getConversationRepository(),
      leadRepository: getLeadRepository(),
      bookingIntakeRepository: getBookingIntakeRepository(),
      followUpRepository: getFollowUpRepository(),
    });

    if (!result) {
      return NextResponse.json({ error: "Account not found." }, { status: 404 });
    }

    return NextResponse.json({ deleted: true, result });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to delete account.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}