import { NextRequest, NextResponse } from "next/server";

import { CookieCurrentSessionProvider } from "@/core/auth/infrastructure/cookie-current-session";
import { getAuthRepository } from "@/core/auth/infrastructure/file-auth-repository";
import { sanitizeHomepageContentInput } from "@/core/publishing/domain/homepage-content";
import { updateSiteContentStore } from "@/core/publishing/infrastructure/file-site-content-store";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  const session = await new CookieCurrentSessionProvider(request, getAuthRepository()).getCurrentSession();

  if (session.role !== "owner_admin") {
    return NextResponse.json({ error: "Owner/admin access required." }, { status: 403 });
  }

  try {
    const body = (await request.json()) as { homepageContent?: unknown };
    const homepageContent = sanitizeHomepageContentInput(body.homepageContent);
    const store = await updateSiteContentStore((current) => ({
      ...current,
      homepageContent,
    }));

    return NextResponse.json({ homepageContent: store.homepageContent });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unable to update homepage content." },
      { status: 400 },
    );
  }
}