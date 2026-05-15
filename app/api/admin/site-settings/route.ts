import { NextRequest, NextResponse } from "next/server";

import { CookieCurrentSessionProvider } from "@/core/auth/infrastructure/cookie-current-session";
import { getAuthRepository } from "@/core/auth/infrastructure/file-auth-repository";
import {
  getSiteThemeSettingsState,
  resetSiteThemeSettings,
  undoSiteThemeSettings,
} from "@/core/site-settings/infrastructure/file-site-settings-store";

export const runtime = "nodejs";

export async function GET(request: NextRequest) {
  const session = await new CookieCurrentSessionProvider(request, getAuthRepository()).getCurrentSession();

  if (session.role !== "owner_admin") {
    return NextResponse.json({ error: "Owner/admin access required." }, { status: 403 });
  }

  const settings = await getSiteThemeSettingsState();
  return NextResponse.json(settings);
}

export async function POST(request: NextRequest) {
  const session = await new CookieCurrentSessionProvider(request, getAuthRepository()).getCurrentSession();

  if (session.role !== "owner_admin") {
    return NextResponse.json({ error: "Owner/admin access required." }, { status: 403 });
  }

  const body = (await request.json()) as { action?: unknown };

  if (body.action === "undo") {
    return NextResponse.json(await undoSiteThemeSettings());
  }

  if (body.action === "reset") {
    return NextResponse.json(await resetSiteThemeSettings());
  }

  return NextResponse.json({ error: "Unsupported admin site-settings action." }, { status: 400 });
}