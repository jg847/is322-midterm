export type LocationAliasEntry = {
  displayName: string;
  timezone: string;
  aliases: string[];
};

export type LocationExtractionResult = {
  rawLocation: string | null;
  normalizedLocation: string | null;
  timezone: string | null;
  matchType: "iana" | "alias" | "unknown" | "none";
};

export const locationAliases: LocationAliasEntry[] = [
  {
    displayName: "Quito, Ecuador",
    timezone: "America/Guayaquil",
    aliases: ["quito", "ecuador", "quito ecuador", "ecuador quito", "guayaquil"],
  },
  {
    displayName: "New York, United States",
    timezone: "America/New_York",
    aliases: ["new york", "new york city", "nyc", "est", "eastern time", "manhattan"],
  },
  {
    displayName: "Los Angeles, United States",
    timezone: "America/Los_Angeles",
    aliases: ["los angeles", "pacific time", "pst", "california"],
  },
  {
    displayName: "Chicago, United States",
    timezone: "America/Chicago",
    aliases: ["chicago", "cst", "central time"],
  },
  {
    displayName: "Mexico City, Mexico",
    timezone: "America/Mexico_City",
    aliases: ["mexico city", "cdmx", "ciudad de mexico"],
  },
  {
    displayName: "Toronto, Canada",
    timezone: "America/Toronto",
    aliases: ["toronto", "ontario", "toronto canada"],
  },
  {
    displayName: "Bogota, Colombia",
    timezone: "America/Bogota",
    aliases: ["bogota", "colombia", "bogota colombia", "colombia bogota"],
  },
  {
    displayName: "Buenos Aires, Argentina",
    timezone: "America/Argentina/Buenos_Aires",
    aliases: ["buenos aires", "argentina", "buenos aires argentina", "argentina buenos aires"],
  },
  {
    displayName: "Sao Paulo, Brazil",
    timezone: "America/Sao_Paulo",
    aliases: ["sao paulo", "sao paulo brazil", "brazil sao paulo"],
  },
  {
    displayName: "London, United Kingdom",
    timezone: "Europe/London",
    aliases: ["london", "uk", "united kingdom", "britain"],
  },
  {
    displayName: "Paris, France",
    timezone: "Europe/Paris",
    aliases: ["paris", "france"],
  },
  {
    displayName: "Berlin, Germany",
    timezone: "Europe/Berlin",
    aliases: ["berlin", "germany", "berlin germany", "germany berlin"],
  },
  {
    displayName: "Dubai, United Arab Emirates",
    timezone: "Asia/Dubai",
    aliases: ["dubai", "uae", "united arab emirates", "dubai uae"],
  },
  {
    displayName: "Mumbai, India",
    timezone: "Asia/Kolkata",
    aliases: ["mumbai", "india", "mumbai india", "delhi", "new delhi"],
  },
  {
    displayName: "Singapore",
    timezone: "Asia/Singapore",
    aliases: ["singapore"],
  },
  {
    displayName: "Tokyo, Japan",
    timezone: "Asia/Tokyo",
    aliases: ["tokyo", "japan"],
  },
  {
    displayName: "Sydney, Australia",
    timezone: "Australia/Sydney",
    aliases: ["sydney", "sydney australia"],
  },
];

function normalizeLocationText(value: string): string {
  return value.toLowerCase().replace(/[^a-z\s/]+/g, " ").replace(/\s+/g, " ").trim();
}

function toTitleCase(value: string): string {
  return value
    .split(/\s+/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

function extractIanaTimezone(message: string): string | undefined {
  const match = message.match(/\b([A-Z][a-zA-Z_]+\/[A-Z][A-Za-z_]+(?:\/[A-Z][A-Za-z_]+)?)\b/);
  return match?.[1];
}

function extractLocationPhrase(message: string): string | null {
  const match = message.match(/\b(?:in|for|at)\s+([^?.!]+?)(?:\?|\.|!|$)/i);
  return match?.[1]?.trim() || null;
}

export function looksLikeLocationQualifiedQuery(message: string): boolean {
  return /\b(?:in|for|at)\s+[a-z]/i.test(message);
}

export function extractLocationFromChat(message: string): LocationExtractionResult {
  const timezone = extractIanaTimezone(message);

  if (timezone) {
    return {
      rawLocation: timezone,
      normalizedLocation: timezone,
      timezone,
      matchType: "iana",
    };
  }

  const rawLocation = extractLocationPhrase(message);

  if (!rawLocation) {
    return {
      rawLocation: null,
      normalizedLocation: null,
      timezone: null,
      matchType: "none",
    };
  }

  const normalizedSearch = normalizeLocationText(rawLocation);
  const matchedAlias = locationAliases.find((entry) => entry.aliases.some((alias) => normalizedSearch.includes(alias)));

  if (matchedAlias) {
    return {
      rawLocation,
      normalizedLocation: matchedAlias.displayName,
      timezone: matchedAlias.timezone,
      matchType: "alias",
    };
  }

  return {
    rawLocation,
    normalizedLocation: toTitleCase(normalizedSearch),
    timezone: null,
    matchType: "unknown",
  };
}