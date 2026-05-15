import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

import type { PublishJobRecord } from "@/core/publishing/domain/publishing";

type PublishJobStore = {
  jobs: PublishJobRecord[];
};

const storageDirectory = path.join(process.cwd(), ".data");
const storagePath = path.join(storageDirectory, "publish-jobs.json");

let writeQueue: Promise<void> = Promise.resolve();

function createEmptyStore(): PublishJobStore {
  return { jobs: [] };
}

async function readStore(): Promise<PublishJobStore> {
  try {
    const raw = await readFile(storagePath, "utf8");
    const parsed = JSON.parse(raw) as Partial<PublishJobStore>;
    return {
      jobs: Array.isArray(parsed.jobs) ? parsed.jobs : [],
    };
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") {
      return createEmptyStore();
    }

    throw error;
  }
}

async function writeStore(store: PublishJobStore): Promise<void> {
  await mkdir(storageDirectory, { recursive: true });
  await writeFile(storagePath, JSON.stringify(store, null, 2), "utf8");
}

export async function listPublishJobs(): Promise<PublishJobRecord[]> {
  const store = await readStore();
  return [...store.jobs].sort((left, right) => right.createdAt.localeCompare(left.createdAt));
}

export async function savePublishJob(job: PublishJobRecord): Promise<void> {
  writeQueue = writeQueue.then(async () => {
    const store = await readStore();
    const jobs = store.jobs.filter((current) => current.publishJobId !== job.publishJobId);
    jobs.push(job);
    await writeStore({ jobs });
  });

  return writeQueue;
}