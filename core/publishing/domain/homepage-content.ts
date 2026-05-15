export type HomepagePromptCardId = "popular_start" | "team_enablement" | "project_scoping";

export type HomepagePromptCard = {
  id: HomepagePromptCardId;
  label: string;
  title: string;
  body: string;
  prompt: string;
};

export type HomepageContent = {
  introKicker: string;
  introTitleWithHistory: string;
  introTitleWithoutHistory: string;
  anonymousNoteKicker: string;
  anonymousNoteTitle: string;
  anonymousNoteCtaLabel: string;
  composerTitle: string;
  composerSubtitle: string;
  composerPlaceholder: string;
  quickPrompts: string[];
  promptCards: HomepagePromptCard[];
};

const promptCardOrder: HomepagePromptCardId[] = ["popular_start", "team_enablement", "project_scoping"];

export const defaultHomepageContent: HomepageContent = {
  introKicker: "Start here",
  introTitleWithHistory: "Pick up where you left off, or start something new.",
  introTitleWithoutHistory: "Use a real scenario, or type your own question below.",
  anonymousNoteKicker: "No account needed",
  anonymousNoteTitle: "Try the chat first. Save it later only if it becomes useful.",
  anonymousNoteCtaLabel: "Sign in to save chats",
  composerTitle: "Start with the messy version",
  composerSubtitle: "Describe the problem in your own words. A rough question is enough to get a useful first answer.",
  composerPlaceholder: "Try something simple: We need help figuring out what to do next.",
  quickPrompts: [
    "What time is it in America/New_York?",
    "What services do you offer?",
    "We need team training on product thinking. Can you help?",
    "Which service fits a company that needs strategic advice?",
  ],
  promptCards: [
    {
      id: "popular_start",
      label: "Popular start",
      title: "We need help deciding what to build next",
      body: "Start with the problem your team is facing and get a concrete recommendation on the right support.",
      prompt: "What services do you offer?",
    },
    {
      id: "team_enablement",
      label: "Team enablement",
      title: "I need training for my team",
      body: "Describe the team, the capability gap, and the outcome you want so the right training shape becomes clear.",
      prompt: "We need team training on product thinking. Can you help?",
    },
    {
      id: "project_scoping",
      label: "Project scoping",
      title: "Can you help scope this project?",
      body: "Lay out the context, constraints, and urgency to turn a fuzzy initiative into a next-step plan.",
      prompt: "Which service fits a company that needs strategic advice?",
    },
  ],
};

function sanitizeLine(value: unknown, label: string, maxLength: number, fallback: string): string {
  if (typeof value !== "string") {
    return fallback;
  }

  const normalized = value.trim().replace(/\s+/g, " ");
  if (!normalized) {
    return fallback;
  }

  return normalized.slice(0, maxLength);
}

function sanitizePromptList(value: unknown): string[] {
  if (!Array.isArray(value)) {
    return defaultHomepageContent.quickPrompts;
  }

  const prompts = value
    .filter((entry): entry is string => typeof entry === "string")
    .map((entry) => entry.trim().replace(/\s+/g, " "))
    .filter(Boolean)
    .slice(0, 6)
    .map((entry) => entry.slice(0, 120));

  return prompts.length > 0 ? prompts : defaultHomepageContent.quickPrompts;
}

function normalizePromptCard(id: HomepagePromptCardId, value: unknown): HomepagePromptCard {
  const fallback = defaultHomepageContent.promptCards.find((card) => card.id === id) ?? defaultHomepageContent.promptCards[0];
  const parsed = value && typeof value === "object" ? (value as Partial<HomepagePromptCard>) : {};

  return {
    id,
    label: sanitizeLine(parsed.label, `${id} label`, 40, fallback.label),
    title: sanitizeLine(parsed.title, `${id} title`, 100, fallback.title),
    body: sanitizeLine(parsed.body, `${id} body`, 220, fallback.body),
    prompt: sanitizeLine(parsed.prompt, `${id} prompt`, 200, fallback.prompt),
  };
}

export function normalizeHomepageContent(value: unknown): HomepageContent {
  const parsed = value && typeof value === "object" ? (value as Partial<HomepageContent>) : {};
  const promptCardMap = new Map<HomepagePromptCardId, unknown>();

  if (Array.isArray(parsed.promptCards)) {
    for (const card of parsed.promptCards) {
      if (!card || typeof card !== "object") {
        continue;
      }

      const cardId = (card as Partial<HomepagePromptCard>).id;
      if (cardId === "popular_start" || cardId === "team_enablement" || cardId === "project_scoping") {
        promptCardMap.set(cardId, card);
      }
    }
  }

  return {
    introKicker: sanitizeLine(parsed.introKicker, "Homepage intro kicker", 40, defaultHomepageContent.introKicker),
    introTitleWithHistory: sanitizeLine(parsed.introTitleWithHistory, "Homepage intro title with history", 160, defaultHomepageContent.introTitleWithHistory),
    introTitleWithoutHistory: sanitizeLine(parsed.introTitleWithoutHistory, "Homepage intro title without history", 160, defaultHomepageContent.introTitleWithoutHistory),
    anonymousNoteKicker: sanitizeLine(parsed.anonymousNoteKicker, "Homepage anonymous note kicker", 40, defaultHomepageContent.anonymousNoteKicker),
    anonymousNoteTitle: sanitizeLine(parsed.anonymousNoteTitle, "Homepage anonymous note title", 160, defaultHomepageContent.anonymousNoteTitle),
    anonymousNoteCtaLabel: sanitizeLine(parsed.anonymousNoteCtaLabel, "Homepage anonymous CTA label", 40, defaultHomepageContent.anonymousNoteCtaLabel),
    composerTitle: sanitizeLine(parsed.composerTitle, "Homepage composer title", 80, defaultHomepageContent.composerTitle),
    composerSubtitle: sanitizeLine(parsed.composerSubtitle, "Homepage composer subtitle", 180, defaultHomepageContent.composerSubtitle),
    composerPlaceholder: sanitizeLine(parsed.composerPlaceholder, "Homepage composer placeholder", 160, defaultHomepageContent.composerPlaceholder),
    quickPrompts: sanitizePromptList(parsed.quickPrompts),
    promptCards: promptCardOrder.map((id) => normalizePromptCard(id, promptCardMap.get(id))),
  };
}

function requireField(value: string, label: string, maxLength: number): string {
  const normalized = value.trim().replace(/\s+/g, " ");

  if (!normalized) {
    throw new Error(`${label} is required.`);
  }

  if (normalized.length > maxLength) {
    throw new Error(`${label} must be ${maxLength} characters or fewer.`);
  }

  return normalized;
}

export function sanitizeHomepagePromptListInput(value: string): string[] {
  const prompts = value
    .split("|")
    .map((entry) => entry.trim().replace(/\s+/g, " "))
    .filter(Boolean);

  if (prompts.length === 0) {
    throw new Error("Homepage quick prompts must include at least one prompt.");
  }

  if (prompts.length > 6) {
    throw new Error("Homepage quick prompts must include at most 6 prompts.");
  }

  return prompts.map((prompt) => requireField(prompt, "Homepage quick prompt", 120));
}

export function sanitizeHomepageContentInput(value: unknown): HomepageContent {
  const parsed = normalizeHomepageContent(value);

  return {
    introKicker: requireField(parsed.introKicker, "Homepage intro kicker", 40),
    introTitleWithHistory: requireField(parsed.introTitleWithHistory, "Homepage intro title with history", 160),
    introTitleWithoutHistory: requireField(parsed.introTitleWithoutHistory, "Homepage intro title without history", 160),
    anonymousNoteKicker: requireField(parsed.anonymousNoteKicker, "Homepage anonymous note kicker", 40),
    anonymousNoteTitle: requireField(parsed.anonymousNoteTitle, "Homepage anonymous note title", 160),
    anonymousNoteCtaLabel: requireField(parsed.anonymousNoteCtaLabel, "Homepage anonymous CTA label", 40),
    composerTitle: requireField(parsed.composerTitle, "Homepage composer title", 80),
    composerSubtitle: requireField(parsed.composerSubtitle, "Homepage composer subtitle", 180),
    composerPlaceholder: requireField(parsed.composerPlaceholder, "Homepage composer placeholder", 160),
    quickPrompts: parsed.quickPrompts.map((prompt) => requireField(prompt, "Homepage quick prompt", 120)),
    promptCards: parsed.promptCards.map((card) => ({
      id: card.id,
      label: requireField(card.label, `Homepage card ${card.id} label`, 40),
      title: requireField(card.title, `Homepage card ${card.id} title`, 100),
      body: requireField(card.body, `Homepage card ${card.id} body`, 220),
      prompt: requireField(card.prompt, `Homepage card ${card.id} prompt`, 200),
    })),
  };
}