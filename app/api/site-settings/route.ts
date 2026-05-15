import { NextResponse } from "next/server";

import { defaultSiteThemeSettings } from "@/core/site-settings/domain/site-theme-settings";
import { getSiteThemeSettingsState } from "@/core/site-settings/infrastructure/file-site-settings-store";

export const runtime = "nodejs";

export async function GET() {
  const settings = await getSiteThemeSettingsState();

  return NextResponse.json({
    settings: settings.current,
    defaults: defaultSiteThemeSettings,
    historyDepth: settings.historyDepth,
  });
}