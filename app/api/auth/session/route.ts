import { NextRequest, NextResponse } from "next/server";

import { getAuthRepository } from "@/core/auth/infrastructure/file-auth-repository";
import { CookieCurrentSessionProvider } from "@/core/auth/infrastructure/cookie-current-session";

export const runtime = "nodejs";

export async function GET(request: NextRequest) {
  const session = await new CookieCurrentSessionProvider(request, getAuthRepository()).getCurrentSession();

  return NextResponse.json({
    currentUser: {
      userId: session.userId,
      email: session.email,
      username: session.username,
      isAuthenticated: session.isAuthenticated,
      role: session.role,
    },
  });
}