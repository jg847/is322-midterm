import type { Metadata } from "next";
import type { CSSProperties } from "react";
import "./globals.css";
import { buildThemeCssVariables, defaultSiteThemeSettings } from "@/core/site-settings/domain/site-theme-settings";
import { readSiteThemeSettingsSnapshot } from "@/core/site-settings/infrastructure/file-site-settings-store";

export function generateMetadata(): Metadata {
  const themeSettings = readSiteThemeSettingsSnapshot();

  return {
    title: themeSettings.chatbotName || defaultSiteThemeSettings.chatbotName,
    description: "Next.js homepage chat with an MCP date and time tool.",
  };
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const themeSettings = readSiteThemeSettingsSnapshot();
  const themeStyle = buildThemeCssVariables(themeSettings) as CSSProperties;

  return (
    <html lang="en">
      <body style={themeStyle}>{children}</body>
    </html>
  );
}