import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

import { listApprovedCaseStudies } from "@/core/case-studies/domain/case-study";
import {
  normalizeHomepageContent,
  sanitizeHomepagePromptListInput,
  type HomepagePromptCardId,
} from "@/core/publishing/domain/homepage-content";
import { getAboutSummary, getContactPaths, listPublishedServices } from "@/core/services/domain/service-catalog";
import type { PublishContentType, PublishJobRecord } from "@/core/publishing/domain/publishing";
import { savePublishJob } from "@/core/publishing/infrastructure/file-publish-job-store";
import { updateSiteContentStore } from "@/core/publishing/infrastructure/file-site-content-store";
import {
  resolveThemeColor,
  resolveButtonStyle,
  resolveFontPreset,
  resolveRadiusPreset,
  sanitizeChatbotName,
  sanitizeHomepageCopy,
  sanitizePanelOpacity,
} from "@/core/site-settings/domain/site-theme-settings";
import {
  resetSiteThemeSettings,
  undoSiteThemeSettings,
  updateSiteThemeSettings,
} from "@/core/site-settings/infrastructure/file-site-settings-store";

type PublishVoiceUpdateInput = {
  actorUserId: string;
  transcript: string;
  audioBuffer: Buffer;
  audioMimeType: string;
  audioExtension: string;
};

type PublishVoiceCommand =
  | {
      contentType: "about";
      actionSummary: string;
      apply: () => Promise<void>;
    }
  | {
      contentType: "contact_pathway";
      actionSummary: string;
      apply: () => Promise<void>;
    }
  | {
      contentType: "service";
      actionSummary: string;
      apply: () => Promise<void>;
    }
  | {
      contentType: "theme_setting";
      actionSummary: string;
      apply: () => Promise<void>;
    }
  | {
      contentType: "homepage_section";
      actionSummary: string;
      apply: () => Promise<void>;
    };

export type PublishVoiceUpdateResult = {
  publishJob: PublishJobRecord;
};

function createId(prefix: string): string {
  return `${prefix}-${crypto.randomUUID()}`;
}

function normalizeValue(value: string): string {
  return value.trim().replace(/\s+/g, " ");
}

function resolveServiceSlug(value: string): "training" | "strategy" | "development" | null {
  const normalized = value.trim().toLowerCase();

  if (normalized.includes("training")) {
    return "training";
  }

  if (normalized.includes("strategy")) {
    return "strategy";
  }

  if (normalized.includes("development")) {
    return "development";
  }

  return null;
}

async function updateHomepageContentSection(
  updater: (current: ReturnType<typeof normalizeHomepageContent>) => ReturnType<typeof normalizeHomepageContent>,
): Promise<void> {
  await updateSiteContentStore((current) => ({
    ...current,
    homepageContent: updater(normalizeHomepageContent(current.homepageContent)),
  }));
}

function resolveHomepageCardId(value: string): HomepagePromptCardId | null {
  if (value === "1") {
    return "popular_start";
  }

  if (value === "2") {
    return "team_enablement";
  }

  if (value === "3") {
    return "project_scoping";
  }

  return null;
}

async function writeAudioArtifact(jobId: string, extension: string, buffer: Buffer): Promise<string> {
  const audioDirectory = path.join(process.cwd(), ".data", "publishing-audio");
  await mkdir(audioDirectory, { recursive: true });
  const absolutePath = path.join(audioDirectory, `${jobId}.${extension}`);
  await writeFile(absolutePath, buffer);
  return path.relative(process.cwd(), absolutePath).replace(/\\/g, "/");
}

function inferPublishVoiceCommand(transcript: string): PublishVoiceCommand {
  const normalized = normalizeValue(transcript);

  const aboutMatch = normalized.match(/^(?:update|set) about(?: summary| section)?(?: to|:) (.+)$/i);
  if (aboutMatch) {
    const nextSummary = normalizeValue(aboutMatch[1]);

    return {
      contentType: "about",
      actionSummary: "Updated the public about summary.",
      apply: async () => {
        await updateSiteContentStore((current) => ({
          ...current,
          aboutSummary: nextSummary,
        }));
      },
    };
  }

  const primaryEmailMatch = normalized.match(/^(?:set|update) primary email(?: to|:) (.+)$/i);
  if (primaryEmailMatch) {
    const emailValue = normalizeValue(primaryEmailMatch[1]);

    return {
      contentType: "contact_pathway",
      actionSummary: "Updated the primary contact path.",
      apply: async () => {
        const currentPaths = getContactPaths();
        const nextPaths = currentPaths.map((path) =>
          path.label === "Primary email" ? { ...path, value: emailValue } : path,
        );

        await updateSiteContentStore((current) => ({
          ...current,
          contactPaths: nextPaths,
        }));
      },
    };
  }

  const consultationPathMatch = normalized.match(/^(?:set|update) consultation path(?: to|:) (.+)$/i);
  if (consultationPathMatch) {
    const pathwayValue = normalizeValue(consultationPathMatch[1]);

    return {
      contentType: "contact_pathway",
      actionSummary: "Updated the consultation contact path.",
      apply: async () => {
        const currentPaths = getContactPaths();
        const nextPaths = currentPaths.map((path) =>
          path.label === "Consultation path" ? { ...path, value: pathwayValue } : path,
        );

        await updateSiteContentStore((current) => ({
          ...current,
          contactPaths: nextPaths,
        }));
      },
    };
  }

  const serviceFieldMatch = normalized.match(/^(?:update|set) (training|strategy|development) service (summary|problem|ideal client|format)(?: to|:) (.+)$/i);
  if (serviceFieldMatch) {
    const serviceSlug = resolveServiceSlug(serviceFieldMatch[1]);
    const fieldLabel = serviceFieldMatch[2].toLowerCase();
    const nextValue = normalizeValue(serviceFieldMatch[3]);

    if (!serviceSlug) {
      throw new Error("Unsupported service target.");
    }

    const fieldName = fieldLabel === "summary"
      ? "summary"
      : fieldLabel === "problem"
        ? "businessProblem"
        : fieldLabel === "ideal client"
          ? "idealClient"
          : "deliveryFormat";

    return {
      contentType: "service",
      actionSummary: `Updated the ${serviceSlug} service ${fieldLabel}.`,
      apply: async () => {
        const nextServices = listPublishedServices().map((service) =>
          service.slug === serviceSlug
            ? {
                ...service,
                [fieldName]: nextValue,
              }
            : service,
        );

        await updateSiteContentStore((current) => ({
          ...current,
          services: nextServices,
        }));
      },
    };
  }

  const serviceArrayMatch = normalized.match(/^(?:add|append) (outcome|proof point) to (training|strategy|development)(?: service)?(?: to|:) (.+)$/i);
  if (serviceArrayMatch) {
    const listName = serviceArrayMatch[1].toLowerCase() === "outcome" ? "outcomes" : "proofPoints";
    const serviceSlug = resolveServiceSlug(serviceArrayMatch[2]);
    const nextValue = normalizeValue(serviceArrayMatch[3]);

    if (!serviceSlug) {
      throw new Error("Unsupported service target.");
    }

    return {
      contentType: "service",
      actionSummary: `Added a ${listName === "outcomes" ? "service outcome" : "proof point"} to ${serviceSlug}.`,
      apply: async () => {
        const nextServices = listPublishedServices().map((service) => {
          if (service.slug !== serviceSlug) {
            return service;
          }

          const nextItems = [...service[listName], nextValue];
          return {
            ...service,
            [listName]: Array.from(new Set(nextItems)),
          };
        });

        await updateSiteContentStore((current) => ({
          ...current,
          services: nextServices,
        }));
      },
    };
  }

  const chatbotNameMatch = normalized.match(/^(?:set|update|change) (?:chatbot|workspace) name(?: to|:) (.+)$/i);
  if (chatbotNameMatch) {
    const chatbotName = sanitizeChatbotName(chatbotNameMatch[1]);

    return {
      contentType: "theme_setting",
      actionSummary: `Updated the chatbot name to ${chatbotName}.`,
      apply: async () => {
        await updateSiteThemeSettings((current) => ({
          ...current,
          chatbotName,
        }));
      },
    };
  }

  const siteColorMatch = normalized.match(/^(?:set|update|change) site background color(?: to|:) (.+)$/i);
  if (siteColorMatch) {
    const color = resolveThemeColor(siteColorMatch[1]);

    if (!color) {
      throw new Error("Site background color must be a supported color name or hex value like #f4efe7.");
    }

    return {
      contentType: "theme_setting",
      actionSummary: `Updated the site background color to ${color}.`,
      apply: async () => {
        await updateSiteThemeSettings((current) => ({
          ...current,
          siteBackgroundColor: color,
        }));
      },
    };
  }

  const chatColorMatch = normalized.match(/^(?:set|update|change) chat background color(?: to|:) (.+)$/i);
  if (chatColorMatch) {
    const color = resolveThemeColor(chatColorMatch[1]);

    if (!color) {
      throw new Error("Chat background color must be a supported color name or hex value like #fffaf3.");
    }

    return {
      contentType: "theme_setting",
      actionSummary: `Updated the chat background color to ${color}.`,
      apply: async () => {
        await updateSiteThemeSettings((current) => ({
          ...current,
          chatBackgroundColor: color,
        }));
      },
    };
  }

  const chatTextColorMatch = normalized.match(/^(?:set|update|change) chat text color(?: to|:) (.+)$/i);
  if (chatTextColorMatch) {
    const color = resolveThemeColor(chatTextColorMatch[1]);

    if (!color) {
      throw new Error("Chat text color must be a supported color name or hex value like #1a1714.");
    }

    return {
      contentType: "theme_setting",
      actionSummary: `Updated the chat text color to ${color}.`,
      apply: async () => {
        await updateSiteThemeSettings((current) => ({
          ...current,
          chatTextColor: color,
        }));
      },
    };
  }

  const accentColorMatch = normalized.match(/^(?:set|update|change) accent color(?: to|:) (.+)$/i);
  if (accentColorMatch) {
    const color = resolveThemeColor(accentColorMatch[1]);

    if (!color) {
      throw new Error("Accent color must be a supported color name or hex value like #ba4a17.");
    }

    return {
      contentType: "theme_setting",
      actionSummary: `Updated the primary accent color to ${color}.`,
      apply: async () => {
        await updateSiteThemeSettings((current) => ({
          ...current,
          accentColor: color,
        }));
      },
    };
  }

  const accentSecondaryColorMatch = normalized.match(/^(?:set|update|change) secondary accent color(?: to|:) (.+)$/i);
  if (accentSecondaryColorMatch) {
    const color = resolveThemeColor(accentSecondaryColorMatch[1]);

    if (!color) {
      throw new Error("Secondary accent color must be a supported color name or hex value like #0f766e.");
    }

    return {
      contentType: "theme_setting",
      actionSummary: `Updated the secondary accent color to ${color}.`,
      apply: async () => {
        await updateSiteThemeSettings((current) => ({
          ...current,
          accentColorSecondary: color,
        }));
      },
    };
  }

  const fontPresetMatch = normalized.match(/^(?:set|update|change) font(?: family)?(?: to|:) (.+)$/i);
  if (fontPresetMatch) {
    const fontPreset = resolveFontPreset(fontPresetMatch[1]);

    if (!fontPreset) {
      throw new Error("Font preset must be editorial, modern, or mono.");
    }

    return {
      contentType: "theme_setting",
      actionSummary: `Updated the font preset to ${fontPreset}.`,
      apply: async () => {
        await updateSiteThemeSettings((current) => ({
          ...current,
          fontPreset,
        }));
      },
    };
  }

  const buttonStyleMatch = normalized.match(/^(?:set|update|change) button style(?: to|:) (.+)$/i);
  if (buttonStyleMatch) {
    const buttonStyle = resolveButtonStyle(buttonStyleMatch[1]);

    if (!buttonStyle) {
      throw new Error("Button style must be filled, soft, or outline.");
    }

    return {
      contentType: "theme_setting",
      actionSummary: `Updated the button style to ${buttonStyle}.`,
      apply: async () => {
        await updateSiteThemeSettings((current) => ({
          ...current,
          buttonStyle,
        }));
      },
    };
  }

  const radiusPresetMatch = normalized.match(/^(?:set|update|change) (?:border )?radius(?: to|:) (.+)$/i);
  if (radiusPresetMatch) {
    const radiusPreset = resolveRadiusPreset(radiusPresetMatch[1]);

    if (!radiusPreset) {
      throw new Error("Radius preset must be small, medium, or large.");
    }

    return {
      contentType: "theme_setting",
      actionSummary: `Updated the radius preset to ${radiusPreset}.`,
      apply: async () => {
        await updateSiteThemeSettings((current) => ({
          ...current,
          radiusPreset,
        }));
      },
    };
  }

  const panelOpacityMatch = normalized.match(/^(?:set|update|change) panel opacity(?: to|:) (.+)$/i);
  if (panelOpacityMatch) {
    const panelOpacity = sanitizePanelOpacity(panelOpacityMatch[1]);

    return {
      contentType: "theme_setting",
      actionSummary: `Updated the panel opacity to ${panelOpacity}.`,
      apply: async () => {
        await updateSiteThemeSettings((current) => ({
          ...current,
          panelOpacity,
        }));
      },
    };
  }

  const homepageHeadlineMatch = normalized.match(/^(?:set|update|change) homepage headline(?: to|:) (.+)$/i);
  if (homepageHeadlineMatch) {
    const homepageHeadline = sanitizeHomepageCopy(homepageHeadlineMatch[1], "Homepage headline", 160);

    return {
      contentType: "theme_setting",
      actionSummary: "Updated the homepage headline.",
      apply: async () => {
        await updateSiteThemeSettings((current) => ({
          ...current,
          homepageHeadline,
        }));
      },
    };
  }

  const homepageSubtitleMatch = normalized.match(/^(?:set|update|change) homepage subtitle(?: to|:) (.+)$/i);
  if (homepageSubtitleMatch) {
    const homepageSubtitle = sanitizeHomepageCopy(homepageSubtitleMatch[1], "Homepage subtitle", 220);

    return {
      contentType: "theme_setting",
      actionSummary: "Updated the homepage subtitle.",
      apply: async () => {
        await updateSiteThemeSettings((current) => ({
          ...current,
          homepageSubtitle,
        }));
      },
    };
  }

  const homepageIntroKickerMatch = normalized.match(/^(?:set|update|change) homepage intro kicker(?: to|:) (.+)$/i);
  if (homepageIntroKickerMatch) {
    const introKicker = sanitizeHomepageCopy(homepageIntroKickerMatch[1], "Homepage intro kicker", 40);

    return {
      contentType: "homepage_section",
      actionSummary: "Updated the homepage intro kicker.",
      apply: async () => {
        await updateHomepageContentSection((current) => ({
          ...current,
          introKicker,
        }));
      },
    };
  }

  const homepageIntroTitleMatch = normalized.match(/^(?:set|update|change) homepage intro title(?: to|:) (.+)$/i);
  if (homepageIntroTitleMatch) {
    const introTitleWithHistory = sanitizeHomepageCopy(homepageIntroTitleMatch[1], "Homepage intro title", 160);

    return {
      contentType: "homepage_section",
      actionSummary: "Updated the homepage intro title for returning visitors.",
      apply: async () => {
        await updateHomepageContentSection((current) => ({
          ...current,
          introTitleWithHistory,
        }));
      },
    };
  }

  const homepageIntroNewTitleMatch = normalized.match(/^(?:set|update|change) homepage intro new title(?: to|:) (.+)$/i);
  if (homepageIntroNewTitleMatch) {
    const introTitleWithoutHistory = sanitizeHomepageCopy(homepageIntroNewTitleMatch[1], "Homepage intro new title", 160);

    return {
      contentType: "homepage_section",
      actionSummary: "Updated the homepage intro title for new visitors.",
      apply: async () => {
        await updateHomepageContentSection((current) => ({
          ...current,
          introTitleWithoutHistory,
        }));
      },
    };
  }

  const homepageAnonymousTitleMatch = normalized.match(/^(?:set|update|change) homepage anonymous note title(?: to|:) (.+)$/i);
  if (homepageAnonymousTitleMatch) {
    const anonymousNoteTitle = sanitizeHomepageCopy(homepageAnonymousTitleMatch[1], "Homepage anonymous note title", 160);

    return {
      contentType: "homepage_section",
      actionSummary: "Updated the homepage anonymous note title.",
      apply: async () => {
        await updateHomepageContentSection((current) => ({
          ...current,
          anonymousNoteTitle,
        }));
      },
    };
  }

  const homepageAnonymousButtonMatch = normalized.match(/^(?:set|update|change) homepage anonymous note button(?: to|:) (.+)$/i);
  if (homepageAnonymousButtonMatch) {
    const anonymousNoteCtaLabel = sanitizeHomepageCopy(homepageAnonymousButtonMatch[1], "Homepage anonymous note button", 40);

    return {
      contentType: "homepage_section",
      actionSummary: "Updated the homepage anonymous note button label.",
      apply: async () => {
        await updateHomepageContentSection((current) => ({
          ...current,
          anonymousNoteCtaLabel,
        }));
      },
    };
  }

  const homepageComposerTitleMatch = normalized.match(/^(?:set|update|change) homepage composer title(?: to|:) (.+)$/i);
  if (homepageComposerTitleMatch) {
    const composerTitle = sanitizeHomepageCopy(homepageComposerTitleMatch[1], "Homepage composer title", 80);

    return {
      contentType: "homepage_section",
      actionSummary: "Updated the homepage composer title.",
      apply: async () => {
        await updateHomepageContentSection((current) => ({
          ...current,
          composerTitle,
        }));
      },
    };
  }

  const homepageComposerSubtitleMatch = normalized.match(/^(?:set|update|change) homepage composer subtitle(?: to|:) (.+)$/i);
  if (homepageComposerSubtitleMatch) {
    const composerSubtitle = sanitizeHomepageCopy(homepageComposerSubtitleMatch[1], "Homepage composer subtitle", 180);

    return {
      contentType: "homepage_section",
      actionSummary: "Updated the homepage composer subtitle.",
      apply: async () => {
        await updateHomepageContentSection((current) => ({
          ...current,
          composerSubtitle,
        }));
      },
    };
  }

  const homepageComposerPlaceholderMatch = normalized.match(/^(?:set|update|change) homepage composer placeholder(?: to|:) (.+)$/i);
  if (homepageComposerPlaceholderMatch) {
    const composerPlaceholder = sanitizeHomepageCopy(homepageComposerPlaceholderMatch[1], "Homepage composer placeholder", 160);

    return {
      contentType: "homepage_section",
      actionSummary: "Updated the homepage composer placeholder.",
      apply: async () => {
        await updateHomepageContentSection((current) => ({
          ...current,
          composerPlaceholder,
        }));
      },
    };
  }

  const homepageQuickPromptsMatch = normalized.match(/^(?:set|update|change) homepage quick prompts(?: to|:) (.+)$/i);
  if (homepageQuickPromptsMatch) {
    const quickPrompts = sanitizeHomepagePromptListInput(homepageQuickPromptsMatch[1]);

    return {
      contentType: "homepage_section",
      actionSummary: "Updated the homepage quick prompts.",
      apply: async () => {
        await updateHomepageContentSection((current) => ({
          ...current,
          quickPrompts,
        }));
      },
    };
  }

  const homepageCardFieldMatch = normalized.match(/^(?:set|update|change) homepage card (1|2|3) (label|title|body|prompt)(?: to|:) (.+)$/i);
  if (homepageCardFieldMatch) {
    const cardId = resolveHomepageCardId(homepageCardFieldMatch[1]);
    const field = homepageCardFieldMatch[2].toLowerCase() as "label" | "title" | "body" | "prompt";
    const maxLength = field === "label" ? 40 : field === "title" ? 100 : field === "body" ? 220 : 200;
    const fieldValue = sanitizeHomepageCopy(homepageCardFieldMatch[3], `Homepage card ${homepageCardFieldMatch[1]} ${field}`, maxLength);

    if (!cardId) {
      throw new Error("Homepage card target must be 1, 2, or 3.");
    }

    return {
      contentType: "homepage_section",
      actionSummary: `Updated homepage card ${homepageCardFieldMatch[1]} ${field}.`,
      apply: async () => {
        await updateHomepageContentSection((current) => ({
          ...current,
          promptCards: current.promptCards.map((card) =>
            card.id === cardId
              ? {
                  ...card,
                  [field]: fieldValue,
                }
              : card,
          ),
        }));
      },
    };
  }

  if (/^(?:undo|revert) (?:last )?(?:theme|style|design) change$/i.test(normalized)) {
    return {
      contentType: "theme_setting",
      actionSummary: "Undid the last theme change.",
      apply: async () => {
        await undoSiteThemeSettings();
      },
    };
  }

  if (/^(?:reset|restore) (?:theme|style|design) to default$/i.test(normalized)) {
    return {
      contentType: "theme_setting",
      actionSummary: "Reset the theme to default.",
      apply: async () => {
        await resetSiteThemeSettings();
      },
    };
  }

  throw new Error(
    "I could not map that transcript to a supported publish command. Try phrases like 'Set chatbot name to ...', 'Set font to modern', 'Set button style to outline', 'Set radius to medium', 'Set accent color to teal', 'Set homepage headline to ...', 'Set homepage intro title to ...', 'Set homepage intro new title to ...', 'Set homepage composer subtitle to ...', 'Set homepage quick prompts to prompt one | prompt two | prompt three', 'Set homepage card 1 title to ...', 'Set site background color to cream', 'Undo last theme change', or 'Reset theme to default'.",
  );
}

export async function publishVoiceUpdate(input: PublishVoiceUpdateInput): Promise<PublishVoiceUpdateResult> {
  const publishJobId = createId("publish");
  const createdAt = new Date().toISOString();
  const sourceAudioPath = await writeAudioArtifact(publishJobId, input.audioExtension, input.audioBuffer);

  try {
    const command = inferPublishVoiceCommand(input.transcript);
    await command.apply();

    const publishJob: PublishJobRecord = {
      publishJobId,
      actorUserId: input.actorUserId,
      contentType: command.contentType,
      actionSummary: command.actionSummary,
      transcript: input.transcript,
      status: "published",
      sourceAudioPath,
      sourceAudioMimeType: input.audioMimeType,
      sourceAudioBytes: input.audioBuffer.byteLength,
      createdAt,
      publishedAt: createdAt,
      errorMessage: null,
    };

    await updateSiteContentStore((current) => ({
      ...current,
      aboutSummary: current.aboutSummary ?? getAboutSummary(),
      contactPaths: current.contactPaths ?? getContactPaths(),
      services: current.services ?? listPublishedServices(),
      caseStudies: current.caseStudies ?? listApprovedCaseStudies(),
      homepageContent: current.homepageContent ?? normalizeHomepageContent(undefined),
    }));
    await savePublishJob(publishJob);
    return { publishJob };
  } catch (error) {
    const publishJob: PublishJobRecord = {
      publishJobId,
      actorUserId: input.actorUserId,
      contentType: "theme_setting" satisfies PublishContentType,
      actionSummary: "Voice publish failed.",
      transcript: input.transcript,
      status: "failed",
      sourceAudioPath,
      sourceAudioMimeType: input.audioMimeType,
      sourceAudioBytes: input.audioBuffer.byteLength,
      createdAt,
      publishedAt: null,
      errorMessage: error instanceof Error ? error.message : "Unable to publish the voice update.",
    };

    await savePublishJob(publishJob);
    return { publishJob };
  }
}