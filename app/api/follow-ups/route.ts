import { NextRequest, NextResponse } from "next/server";

import { CookieCurrentSessionProvider } from "@/core/auth/infrastructure/cookie-current-session";
import { getAuthRepository } from "@/core/auth/infrastructure/file-auth-repository";
import { listFollowUps } from "@/core/follow-up/application/use-cases/list-follow-ups";
import { getFollowUpSummary } from "@/core/follow-up/application/use-cases/get-follow-up-summary";
import { getFollowUpRepository } from "@/core/follow-up/infrastructure/file-follow-up-repository";

export const runtime = "nodejs";

export async function GET(request: NextRequest) {
  const authRepository = getAuthRepository();
  const session = await new CookieCurrentSessionProvider(request, authRepository).getCurrentSession();

  if (session.role !== "owner_admin") {
    return NextResponse.json({ error: "Owner/admin access required." }, { status: 403 });
  }

  const followUpRepository = getFollowUpRepository();
  const [summary, followUps] = await Promise.all([
    getFollowUpSummary(followUpRepository),
    listFollowUps(followUpRepository),
  ]);

  return NextResponse.json({ followUpSummary: summary, followUps });
}