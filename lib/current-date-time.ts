export type CurrentDateTimeInput = {
  timezone?: string;
  locale?: string;
};

export type CurrentDateTimeResult = {
  iso: string;
  timezone: string;
  locale: string;
  date: string;
  time: string;
  dateTime: string;
};

function resolveLocale(locale?: string): string {
  return typeof locale === "string" && locale.trim() ? locale.trim() : "en-US";
}

function resolveTimezone(timezone?: string): string {
  return typeof timezone === "string" && timezone.trim()
    ? timezone.trim()
    : Intl.DateTimeFormat().resolvedOptions().timeZone;
}

function assertValidTimezone(timezone: string) {
  try {
    new Intl.DateTimeFormat("en-US", { timeZone: timezone }).format(new Date());
  } catch {
    throw new Error("Invalid timezone. Use an IANA timezone such as America/New_York.");
  }
}

export function getCurrentDateTime(
  input: CurrentDateTimeInput = {},
  now: Date = new Date(),
): CurrentDateTimeResult {
  const locale = resolveLocale(input.locale);
  const timezone = resolveTimezone(input.timezone);

  assertValidTimezone(timezone);

  return {
    iso: now.toISOString(),
    timezone,
    locale,
    date: new Intl.DateTimeFormat(locale, { dateStyle: "full", timeZone: timezone }).format(now),
    time: new Intl.DateTimeFormat(locale, { timeStyle: "long", timeZone: timezone }).format(now),
    dateTime: new Intl.DateTimeFormat(locale, {
      dateStyle: "full",
      timeStyle: "long",
      timeZone: timezone,
    }).format(now),
  };
}