import { existsSync, readFileSync } from "node:fs";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

import { normalizeHomepageContent, type HomepageContent } from "@/core/publishing/domain/homepage-content";

export type StoredContactPath = {
  label: string;
  value: string;
};

export type StoredServiceDefinition = {
  slug: string;
  title: string;
  summary: string;
  businessProblem: string;
  deliveryFormat: string;
  idealClient: string;
  outcomes: string[];
  links: string[];
  status: "published";
  expertiseAreas: string[];
  proofPoints: string[];
  keywords: string[];
};

export type StoredCaseStudyRecord = {
  slug: string;
  title: string;
  clientType: string;
  problem: string;
  approach: string;
  outcome: string;
  relatedServices: string[];
  evidence: string[];
  status: "approved";
  keywords: string[];
};

export type SiteContentStore = {
  aboutSummary?: string;
  contactPaths?: StoredContactPath[];
  services?: StoredServiceDefinition[];
  caseStudies?: StoredCaseStudyRecord[];
  homepageContent?: HomepageContent;
};

const storageDirectory = path.join(process.cwd(), ".data");
const storagePath = path.join(storageDirectory, "site-content.json");

let writeQueue: Promise<void> = Promise.resolve();

function createEmptyStore(): SiteContentStore {
  return {};
}

function normalizeStore(value: unknown): SiteContentStore {
  if (!value || typeof value !== "object") {
    return createEmptyStore();
  }

  const parsed = value as Partial<SiteContentStore>;

  return {
    aboutSummary: typeof parsed.aboutSummary === "string" ? parsed.aboutSummary : undefined,
    contactPaths: Array.isArray(parsed.contactPaths) ? parsed.contactPaths : undefined,
    services: Array.isArray(parsed.services) ? parsed.services : undefined,
    caseStudies: Array.isArray(parsed.caseStudies) ? parsed.caseStudies : undefined,
    homepageContent: parsed.homepageContent ? normalizeHomepageContent(parsed.homepageContent) : undefined,
  };
}

export function readSiteContentSnapshot(): SiteContentStore | null {
  try {
    if (!existsSync(storagePath)) {
      return null;
    }

    return normalizeStore(JSON.parse(readFileSync(storagePath, "utf8")));
  } catch {
    return null;
  }
}

async function readStore(): Promise<SiteContentStore> {
  try {
    const raw = await readFile(storagePath, "utf8");
    return normalizeStore(JSON.parse(raw));
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") {
      return createEmptyStore();
    }

    throw error;
  }
}

async function writeStore(store: SiteContentStore): Promise<void> {
  await mkdir(storageDirectory, { recursive: true });
  await writeFile(storagePath, JSON.stringify(store, null, 2), "utf8");
}

export async function updateSiteContentStore(updater: (current: SiteContentStore) => SiteContentStore): Promise<SiteContentStore> {
  let nextStore = createEmptyStore();

  writeQueue = writeQueue.then(async () => {
    const current = await readStore();
    nextStore = updater(current);
    await writeStore(nextStore);
  });

  await writeQueue;
  return nextStore;
}