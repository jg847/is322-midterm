import { NextRequest, NextResponse } from "next/server";

import { signInWithVerifiedEmail } from "@/core/auth/application/use-cases/sign-in-with-verified-email";
import { AUTH_SESSION_COOKIE } from "@/core/auth/infrastructure/cookie-current-session";
import {
  exchangeGoogleAuthorizationCode,
  getGoogleOauthConfig,
  GOOGLE_OAUTH_STATE_COOKIE,
  verifyGoogleIdToken,
} from "@/core/auth/infrastructure/google-oauth";
import { getAuthRepository } from "@/core/auth/infrastructure/file-auth-repository";

export const runtime = "nodejs";

function buildRedirectUrl(request: NextRequest, params: Record<string, string | null> = {}): URL {
  const url = new URL("/", request.nextUrl.origin);

  for (const [key, value] of Object.entries(params)) {
    if (value) {
      url.searchParams.set(key, value);
    }
  }

  return url;
}

export async function GET(request: NextRequest) {
  const state = request.nextUrl.searchParams.get("state");
  const code = request.nextUrl.searchParams.get("code");
  const returnedError = request.nextUrl.searchParams.get("error");
  const storedState = request.cookies.get(GOOGLE_OAUTH_STATE_COOKIE)?.value;
  const authRepository = getAuthRepository();

  if (returnedError) {
    return NextResponse.redirect(buildRedirectUrl(request, { authError: "google_access_denied" }));
  }

  if (!state || !storedState || state !== storedState || !code) {
    return NextResponse.redirect(buildRedirectUrl(request, { authError: "google_state_invalid" }));
  }

  const config = getGoogleOauthConfig(request.nextUrl.origin);

  if (!config) {
    return NextResponse.redirect(buildRedirectUrl(request, { authError: "google_not_configured" }));
  }

  try {
    const tokenResponse = await exchangeGoogleAuthorizationCode(code, config);
    const identity = await verifyGoogleIdToken(tokenResponse.idToken, config.clientId);
    const { user, session } = await signInWithVerifiedEmail(identity.email, authRepository, {
      suggestedUsername: identity.name,
    });
    const response = NextResponse.redirect(buildRedirectUrl(request, { authSuccess: "google" }));

    response.cookies.set({
      name: AUTH_SESSION_COOKIE,
      value: session.sessionId,
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      expires: new Date(session.expiresAt),
    });
    response.cookies.set({
      name: GOOGLE_OAUTH_STATE_COOKIE,
      value: "",
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      expires: new Date(0),
    });

    return response;
  } catch {
    return NextResponse.redirect(buildRedirectUrl(request, { authError: "google_sign_in_failed" }));
  }
}