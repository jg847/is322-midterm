export type SiteThemeSettings = {
  chatbotName: string;
  siteBackgroundColor: string;
  chatBackgroundColor: string;
  chatTextColor: string;
  accentColor: string;
  accentColorSecondary: string;
  fontPreset: "editorial" | "modern" | "mono";
  buttonStyle: "filled" | "soft" | "outline";
  radiusPreset: "small" | "medium" | "large";
  panelOpacity: number;
  homepageHeadline: string;
  homepageSubtitle: string;
};

export const defaultSiteThemeSettings: SiteThemeSettings = {
  chatbotName: "Chat-first workspace",
  siteBackgroundColor: "#f4efe7",
  chatBackgroundColor: "#fffaf3",
  chatTextColor: "#1a1714",
  accentColor: "#ba4a17",
  accentColorSecondary: "#0f766e",
  fontPreset: "editorial",
  buttonStyle: "filled",
  radiusPreset: "large",
  panelOpacity: 0.92,
  homepageHeadline: "Welcome back, {name}. What is your team stuck on?",
  homepageSubtitle: "Start with the problem, the decision, or the next step you need help with. The workspace stays quiet until you need it.",
};

const fontPresetMap = {
  editorial: '"Iowan Old Style", "Palatino Linotype", "Book Antiqua", Georgia, serif',
  modern: '"Aptos", "Segoe UI", "Helvetica Neue", Arial, sans-serif',
  mono: '"Cascadia Code", "Consolas", "SFMono-Regular", monospace',
} as const;

const radiusPresetMap = {
  small: { panel: "18px", control: "12px", button: "12px" },
  medium: { panel: "26px", control: "18px", button: "18px" },
  large: { panel: "34px", control: "999px", button: "999px" },
} as const;

const namedColorMap: Record<string, string> = {
  white: "#ffffff",
  black: "#000000",
  cream: "#f4efe7",
  beige: "#e9dcc7",
  ivory: "#fff8ef",
  sand: "#d9c3a2",
  tan: "#b89068",
  brown: "#6f4e37",
  gray: "#808080",
  grey: "#808080",
  charcoal: "#36454f",
  navy: "#1f3b5b",
  blue: "#2563eb",
  teal: "#0f766e",
  green: "#2f855a",
  olive: "#708238",
  yellow: "#d4a017",
  gold: "#c99700",
  orange: "#dd6b20",
  red: "#c53030",
  pink: "#d53f8c",
  purple: "#805ad5",
};

function expandShortHex(value: string): string {
  const normalized = value.toLowerCase();

  if (!/^#[0-9a-f]{3}$/.test(normalized)) {
    return normalized;
  }

  return `#${normalized[1]}${normalized[1]}${normalized[2]}${normalized[2]}${normalized[3]}${normalized[3]}`;
}

function clampByte(value: number): number {
  return Math.max(0, Math.min(255, Math.round(value)));
}

function parseHexColor(value: string): { red: number; green: number; blue: number } | null {
  const normalized = expandShortHex(value.trim().toLowerCase());

  if (!/^#[0-9a-f]{6}$/.test(normalized)) {
    return null;
  }

  return {
    red: Number.parseInt(normalized.slice(1, 3), 16),
    green: Number.parseInt(normalized.slice(3, 5), 16),
    blue: Number.parseInt(normalized.slice(5, 7), 16),
  };
}

function toHexColor(color: { red: number; green: number; blue: number }): string {
  return `#${clampByte(color.red).toString(16).padStart(2, "0")}${clampByte(color.green).toString(16).padStart(2, "0")}${clampByte(color.blue).toString(16).padStart(2, "0")}`;
}

function toRgbaString(color: string, alpha: number): string {
  const parsed = parseHexColor(color);

  if (!parsed) {
    return color;
  }

  return `rgba(${parsed.red}, ${parsed.green}, ${parsed.blue}, ${alpha})`;
}

function mixColors(source: string, target: string, targetWeight: number): string {
  const sourceRgb = parseHexColor(source);
  const targetRgb = parseHexColor(target);

  if (!sourceRgb || !targetRgb) {
    return source;
  }

  const sourceWeight = 1 - targetWeight;

  return toHexColor({
    red: sourceRgb.red * sourceWeight + targetRgb.red * targetWeight,
    green: sourceRgb.green * sourceWeight + targetRgb.green * targetWeight,
    blue: sourceRgb.blue * sourceWeight + targetRgb.blue * targetWeight,
  });
}

export function resolveThemeColor(input: string): string | null {
  const normalized = input.trim().toLowerCase().replace(/[.]/g, "");

  if (namedColorMap[normalized]) {
    return namedColorMap[normalized];
  }

  if (/^#[0-9a-f]{3}([0-9a-f]{3})?$/i.test(normalized)) {
    return expandShortHex(normalized);
  }

  return null;
}

export function sanitizeChatbotName(input: string): string {
  const trimmed = input.trim().replace(/\s+/g, " ");

  if (trimmed.length < 2 || trimmed.length > 60) {
    throw new Error("Chatbot name must be between 2 and 60 characters.");
  }

  return trimmed;
}

export function sanitizeHomepageCopy(input: string, fieldLabel: string, maxLength: number): string {
  const trimmed = input.trim().replace(/\s+/g, " ");

  if (trimmed.length < 8 || trimmed.length > maxLength) {
    throw new Error(`${fieldLabel} must be between 8 and ${maxLength} characters.`);
  }

  return trimmed;
}

export function sanitizePanelOpacity(input: string): number {
  const normalized = input.trim().toLowerCase().replace(/percent/g, "").replace(/%/g, "").trim();
  const numeric = Number.parseFloat(normalized);

  if (Number.isNaN(numeric)) {
    throw new Error("Panel opacity must be a number such as 0.85 or 85 percent.");
  }

  const value = numeric > 1 ? numeric / 100 : numeric;

  if (value < 0.45 || value > 1) {
    throw new Error("Panel opacity must stay between 0.45 and 1.0.");
  }

  return Number(value.toFixed(2));
}

export function resolveFontPreset(input: string): SiteThemeSettings["fontPreset"] | null {
  const normalized = input.trim().toLowerCase();

  if (/editorial|serif|classic/.test(normalized)) {
    return "editorial";
  }

  if (/modern|sans/.test(normalized)) {
    return "modern";
  }

  if (/mono|monospace|code/.test(normalized)) {
    return "mono";
  }

  return null;
}

export function resolveButtonStyle(input: string): SiteThemeSettings["buttonStyle"] | null {
  const normalized = input.trim().toLowerCase();

  if (/filled|solid/.test(normalized)) {
    return "filled";
  }

  if (/soft|subtle/.test(normalized)) {
    return "soft";
  }

  if (/outline|outlined/.test(normalized)) {
    return "outline";
  }

  return null;
}

export function resolveRadiusPreset(input: string): SiteThemeSettings["radiusPreset"] | null {
  const normalized = input.trim().toLowerCase();

  if (/small|tight|compact/.test(normalized)) {
    return "small";
  }

  if (/medium|rounded/.test(normalized)) {
    return "medium";
  }

  if (/large|pill|curved/.test(normalized)) {
    return "large";
  }

  return null;
}

export function renderHomepageHeadline(template: string, personalizedName: string | null): string {
  if (template.includes("{name}")) {
    return template.replace(/\{name\}/g, personalizedName ?? "there");
  }

  return template;
}

export function buildThemeCssVariables(settings: SiteThemeSettings): Record<string, string> {
  const radius = radiusPresetMap[settings.radiusPreset];
  const primaryButtonBackground = settings.buttonStyle === "filled"
    ? `linear-gradient(135deg, ${settings.accentColor}, ${mixColors(settings.accentColor, "#ffffff", 0.18)})`
    : settings.buttonStyle === "soft"
      ? toRgbaString(settings.accentColor, 0.14)
      : "transparent";
  const primaryButtonText = settings.buttonStyle === "filled" ? "#ffffff" : settings.accentColor;
  const secondaryButtonBackground = settings.buttonStyle === "outline"
    ? "transparent"
    : settings.buttonStyle === "soft"
      ? toRgbaString(settings.accentColorSecondary, 0.08)
      : "rgba(255, 255, 255, 0.68)";

  return {
    "--font-family-body": fontPresetMap[settings.fontPreset],
    "--site-bg": settings.siteBackgroundColor,
    "--site-bg-soft": mixColors(settings.siteBackgroundColor, "#ffffff", 0.28),
    "--site-bg-deep": mixColors(settings.siteBackgroundColor, "#000000", 0.06),
    "--chat-bg-top": mixColors(settings.chatBackgroundColor, "#ffffff", 0.16),
    "--chat-bg-bottom": settings.chatBackgroundColor,
    "--panel-surface-top": toRgbaString(mixColors(settings.chatBackgroundColor, "#ffffff", 0.16), settings.panelOpacity),
    "--panel-surface-bottom": toRgbaString(settings.chatBackgroundColor, settings.panelOpacity),
    "--chat-text": settings.chatTextColor,
    "--chat-muted": mixColors(settings.chatTextColor, settings.siteBackgroundColor, 0.34),
    "--chat-kicker": mixColors(settings.chatTextColor, settings.accentColorSecondary, 0.2),
    "--accent": settings.accentColor,
    "--accent-2": settings.accentColorSecondary,
    "--accent-3": mixColors(settings.accentColorSecondary, settings.chatTextColor, 0.34),
    "--panel-radius": radius.panel,
    "--control-radius": radius.control,
    "--button-radius": radius.button,
    "--primary-button-bg": primaryButtonBackground,
    "--primary-button-text": primaryButtonText,
    "--primary-button-border": settings.buttonStyle === "outline"
      ? `1px solid ${toRgbaString(settings.accentColor, 0.42)}`
      : settings.buttonStyle === "soft"
        ? `1px solid ${toRgbaString(settings.accentColor, 0.18)}`
        : "1px solid transparent",
    "--secondary-button-bg": secondaryButtonBackground,
    "--secondary-button-text": settings.buttonStyle === "filled" ? settings.chatTextColor : settings.accentColorSecondary,
    "--secondary-button-border": `1px solid ${toRgbaString(settings.accentColorSecondary, 0.22)}`,
  };
}