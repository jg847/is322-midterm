import { NextRequest, NextResponse } from "next/server";

import { buildGoogleAuthorizationUrl, getGoogleOauthConfig, GOOGLE_OAUTH_STATE_COOKIE } from "@/core/auth/infrastructure/google-oauth";

export const runtime = "nodejs";

export async function GET(request: NextRequest) {
  const config = getGoogleOauthConfig(request.nextUrl.origin);

  if (!config) {
    return NextResponse.json({ error: "Google sign-in is not configured for this environment." }, { status: 400 });
  }

  const state = crypto.randomUUID();
  const response = NextResponse.redirect(buildGoogleAuthorizationUrl(config, state));
  response.cookies.set({
    name: GOOGLE_OAUTH_STATE_COOKIE,
    value: state,
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 10,
  });

  return response;
}