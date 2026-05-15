import { NextRequest, NextResponse } from "next/server";

import { verifySignInCode } from "@/core/auth/application/use-cases/verify-sign-in-code";
import { AUTH_SESSION_COOKIE } from "@/core/auth/infrastructure/cookie-current-session";
import { getAuthRepository } from "@/core/auth/infrastructure/file-auth-repository";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  const body = (await request.json()) as { email?: unknown; code?: unknown };

  if (typeof body.email !== "string") {
    return NextResponse.json({ error: "email must be a string." }, { status: 400 });
  }

  if (typeof body.code !== "string") {
    return NextResponse.json({ error: "code must be a string." }, { status: 400 });
  }

  try {
    const result = await verifySignInCode(body.email, body.code, getAuthRepository());
    const response = NextResponse.json({
      currentUser: {
        userId: result.user.userId,
        email: result.user.email,
        username: result.user.username ?? null,
        isAuthenticated: true,
        role: result.user.role,
      },
    });

    response.cookies.set({
      name: AUTH_SESSION_COOKIE,
      value: result.session.sessionId,
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      expires: new Date(result.session.expiresAt),
    });

    return response;
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to verify sign-in code.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}