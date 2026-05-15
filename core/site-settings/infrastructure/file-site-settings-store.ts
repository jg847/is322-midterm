import { existsSync, readFileSync } from "node:fs";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

import { defaultSiteThemeSettings, type SiteThemeSettings } from "@/core/site-settings/domain/site-theme-settings";

type SiteSettingsStore = {
  current: SiteThemeSettings;
  history: SiteThemeSettings[];
};

const storageDirectory = path.join(process.cwd(), ".data");
const storagePath = path.join(storageDirectory, "site-settings.json");

let writeQueue: Promise<void> = Promise.resolve();

function createDefaultStore(): SiteSettingsStore {
  return {
    current: defaultSiteThemeSettings,
    history: [],
  };
}

function normalizeSettings(value: unknown): SiteThemeSettings {
  if (!value || typeof value !== "object") {
    return defaultSiteThemeSettings;
  }

  const parsed = value as Partial<SiteThemeSettings>;

  return {
    chatbotName: typeof parsed.chatbotName === "string" ? parsed.chatbotName : defaultSiteThemeSettings.chatbotName,
    siteBackgroundColor: typeof parsed.siteBackgroundColor === "string" ? parsed.siteBackgroundColor : defaultSiteThemeSettings.siteBackgroundColor,
    chatBackgroundColor: typeof parsed.chatBackgroundColor === "string" ? parsed.chatBackgroundColor : defaultSiteThemeSettings.chatBackgroundColor,
    chatTextColor: typeof parsed.chatTextColor === "string" ? parsed.chatTextColor : defaultSiteThemeSettings.chatTextColor,
    accentColor: typeof parsed.accentColor === "string" ? parsed.accentColor : defaultSiteThemeSettings.accentColor,
    accentColorSecondary: typeof parsed.accentColorSecondary === "string" ? parsed.accentColorSecondary : defaultSiteThemeSettings.accentColorSecondary,
    fontPreset: parsed.fontPreset === "editorial" || parsed.fontPreset === "modern" || parsed.fontPreset === "mono"
      ? parsed.fontPreset
      : defaultSiteThemeSettings.fontPreset,
    buttonStyle: parsed.buttonStyle === "filled" || parsed.buttonStyle === "soft" || parsed.buttonStyle === "outline"
      ? parsed.buttonStyle
      : defaultSiteThemeSettings.buttonStyle,
    radiusPreset: parsed.radiusPreset === "small" || parsed.radiusPreset === "medium" || parsed.radiusPreset === "large"
      ? parsed.radiusPreset
      : defaultSiteThemeSettings.radiusPreset,
    panelOpacity: typeof parsed.panelOpacity === "number" ? parsed.panelOpacity : defaultSiteThemeSettings.panelOpacity,
    homepageHeadline: typeof parsed.homepageHeadline === "string" ? parsed.homepageHeadline : defaultSiteThemeSettings.homepageHeadline,
    homepageSubtitle: typeof parsed.homepageSubtitle === "string" ? parsed.homepageSubtitle : defaultSiteThemeSettings.homepageSubtitle,
  };
}

function normalizeStore(value: unknown): SiteSettingsStore {
  if (!value || typeof value !== "object") {
    return createDefaultStore();
  }

  const parsed = value as Partial<SiteSettingsStore>;

  return {
    current: normalizeSettings(parsed.current),
    history: Array.isArray(parsed.history) ? parsed.history.map(normalizeSettings) : [],
  };
}

async function readStore(): Promise<SiteSettingsStore> {
  try {
    const raw = await readFile(storagePath, "utf8");
    return normalizeStore(JSON.parse(raw));
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") {
      return createDefaultStore();
    }

    throw error;
  }
}

function readStoreSync(): SiteSettingsStore {
  try {
    if (!existsSync(storagePath)) {
      return createDefaultStore();
    }

    return normalizeStore(JSON.parse(readFileSync(storagePath, "utf8")));
  } catch {
    return createDefaultStore();
  }
}

async function writeStore(store: SiteSettingsStore): Promise<void> {
  await mkdir(storageDirectory, { recursive: true });
  await writeFile(storagePath, JSON.stringify(store, null, 2), "utf8");
}

export function readSiteThemeSettingsSnapshot(): SiteThemeSettings {
  return readStoreSync().current;
}

export async function getSiteThemeSettingsState(): Promise<{ current: SiteThemeSettings; historyDepth: number }> {
  const store = await readStore();
  return {
    current: store.current,
    historyDepth: store.history.length,
  };
}

export async function updateSiteThemeSettings(updater: (current: SiteThemeSettings) => SiteThemeSettings): Promise<{ current: SiteThemeSettings; historyDepth: number }> {
  let nextStore = createDefaultStore();

  writeQueue = writeQueue.then(async () => {
    const currentStore = await readStore();
    nextStore = {
      current: updater(currentStore.current),
      history: [...currentStore.history, currentStore.current].slice(-30),
    };
    await writeStore(nextStore);
  });

  await writeQueue;
  return {
    current: nextStore.current,
    historyDepth: nextStore.history.length,
  };
}

export async function undoSiteThemeSettings(): Promise<{ current: SiteThemeSettings; historyDepth: number }> {
  let nextStore = createDefaultStore();

  writeQueue = writeQueue.then(async () => {
    const currentStore = await readStore();
    const previous = currentStore.history[currentStore.history.length - 1] ?? currentStore.current;
    nextStore = {
      current: previous,
      history: currentStore.history.slice(0, -1),
    };
    await writeStore(nextStore);
  });

  await writeQueue;
  return {
    current: nextStore.current,
    historyDepth: nextStore.history.length,
  };
}

export async function resetSiteThemeSettings(): Promise<{ current: SiteThemeSettings; historyDepth: number }> {
  let nextStore = createDefaultStore();

  writeQueue = writeQueue.then(async () => {
    const currentStore = await readStore();
    nextStore = {
      current: defaultSiteThemeSettings,
      history: [...currentStore.history, currentStore.current].slice(-30),
    };
    await writeStore(nextStore);
  });

  await writeQueue;
  return {
    current: nextStore.current,
    historyDepth: nextStore.history.length,
  };
}