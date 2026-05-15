import { NextRequest, NextResponse } from "next/server";

import { deleteAccountData } from "@/core/auth/application/use-cases/delete-account-data";
import { updateUserProfile } from "@/core/auth/application/use-cases/update-user-profile";
import { AUTH_SESSION_COOKIE, CookieCurrentSessionProvider } from "@/core/auth/infrastructure/cookie-current-session";
import { getAuthRepository } from "@/core/auth/infrastructure/file-auth-repository";
import { getBookingIntakeRepository } from "@/core/booking/infrastructure/file-booking-intake-repository";
import { getConversationRepository } from "@/core/conversations/infrastructure/file-conversation-repository";
import { getFollowUpRepository } from "@/core/follow-up/infrastructure/file-follow-up-repository";
import { getLeadRepository } from "@/core/leads/infrastructure/file-lead-repository";

export const runtime = "nodejs";

export async function PATCH(request: NextRequest) {
  const authRepository = getAuthRepository();
  const session = await new CookieCurrentSessionProvider(request, authRepository).getCurrentSession();

  if (!session.isAuthenticated) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  const body = (await request.json()) as { username?: unknown };

  if (typeof body.username !== "string") {
    return NextResponse.json({ error: "username must be a string." }, { status: 400 });
  }

  try {
    const user = await updateUserProfile(session.userId, { username: body.username }, authRepository);

    if (!user) {
      return NextResponse.json({ error: "Account not found." }, { status: 404 });
    }

    return NextResponse.json({
      currentUser: {
        userId: user.userId,
        email: user.email,
        username: user.username ?? null,
        isAuthenticated: true,
        role: user.role,
      },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to update profile.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

export async function DELETE(request: NextRequest) {
  const authRepository = getAuthRepository();
  const session = await new CookieCurrentSessionProvider(request, authRepository).getCurrentSession();

  if (!session.isAuthenticated) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  try {
    const result = await deleteAccountData(session.userId, {
      authRepository,
      conversationRepository: getConversationRepository(),
      leadRepository: getLeadRepository(),
      bookingIntakeRepository: getBookingIntakeRepository(),
      followUpRepository: getFollowUpRepository(),
    });

    if (!result) {
      return NextResponse.json({ error: "Account not found." }, { status: 404 });
    }

    const response = NextResponse.json({ deleted: true, result });
    response.cookies.set({
      name: AUTH_SESSION_COOKIE,
      value: "",
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      expires: new Date(0),
    });

    return response;
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to delete account.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}