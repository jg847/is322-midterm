import { NextResponse } from "next/server";

import { defaultHomepageContent, normalizeHomepageContent } from "@/core/publishing/domain/homepage-content";
import { readSiteContentSnapshot } from "@/core/publishing/infrastructure/file-site-content-store";

export const runtime = "nodejs";

export async function GET() {
  const snapshot = readSiteContentSnapshot();

  return NextResponse.json({
    homepageContent: normalizeHomepageContent(snapshot?.homepageContent),
    defaults: defaultHomepageContent,
  });
}