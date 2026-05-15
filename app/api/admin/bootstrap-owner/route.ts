import { NextRequest, NextResponse } from "next/server";

import { getConfiguredOwnerAdminEmail } from "@/core/auth/domain/auth-email";
import { CookieCurrentSessionProvider } from "@/core/auth/infrastructure/cookie-current-session";
import { getAuthRepository } from "@/core/auth/infrastructure/file-auth-repository";
import { bootstrapOwnerAdmin, canBootstrapOwnerAdmin } from "@/core/admin/application/use-cases/bootstrap-owner-admin";

export const runtime = "nodejs";

export async function GET(request: NextRequest) {
  const authRepository = getAuthRepository();
  const session = await new CookieCurrentSessionProvider(request, authRepository).getCurrentSession();
  const configuredOwnerEmail = getConfiguredOwnerAdminEmail();

  return NextResponse.json({
    currentUser: {
      userId: session.userId,
      email: session.email,
      username: session.username,
      isAuthenticated: session.isAuthenticated,
      role: session.role,
    },
    canBootstrapOwner:
      session.isAuthenticated && !configuredOwnerEmail
        ? await canBootstrapOwnerAdmin(authRepository)
        : false,
  });
}

export async function POST(request: NextRequest) {
  const authRepository = getAuthRepository();
  const session = await new CookieCurrentSessionProvider(request, authRepository).getCurrentSession();

  if (getConfiguredOwnerAdminEmail()) {
    return NextResponse.json(
      { error: "OWNER_ADMIN_EMAIL is configured for this deployment. Sign in with that verified email to become owner/admin." },
      { status: 400 },
    );
  }

  if (!session.isAuthenticated) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  try {
    const user = await bootstrapOwnerAdmin(session.userId, authRepository);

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
    const message = error instanceof Error ? error.message : "Unable to bootstrap owner/admin.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}