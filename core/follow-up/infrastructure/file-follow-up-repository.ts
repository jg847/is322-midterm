import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

import type { FollowUpRepository } from "@/core/follow-up/application/ports/follow-up-repository";
import type { FollowUpRecord } from "@/core/follow-up/domain/follow-up";

type PersistedFollowUpStore = {
  followUps: FollowUpRecord[];
};

const storageDirectory = path.join(process.cwd(), ".data");
const storagePath = path.join(storageDirectory, "follow-ups.json");

function createEmptyStore(): PersistedFollowUpStore {
  return { followUps: [] };
}

class FileFollowUpRepository implements FollowUpRepository {
  private writeQueue: Promise<void> = Promise.resolve();

  async save(record: FollowUpRecord): Promise<void> {
    this.writeQueue = this.writeQueue.then(async () => {
      const store = await this.readStore();
      const followUps = store.followUps.filter((current) => current.followUpId !== record.followUpId);
      followUps.push(record);
      await this.writeStore({ followUps });
    });

    return this.writeQueue;
  }

  async getByIntakeId(intakeId: string): Promise<FollowUpRecord | null> {
    const store = await this.readStore();
    return store.followUps.find((record) => record.intakeId === intakeId) ?? null;
  }

  async getByLeadId(leadId: string): Promise<FollowUpRecord | null> {
    const store = await this.readStore();
    return store.followUps.find((record) => record.leadId === leadId) ?? null;
  }

  async getById(followUpId: string): Promise<FollowUpRecord | null> {
    const store = await this.readStore();
    return store.followUps.find((record) => record.followUpId === followUpId) ?? null;
  }

  async listAll(): Promise<FollowUpRecord[]> {
    const store = await this.readStore();
    return [...store.followUps].sort((left, right) => right.updatedAt.localeCompare(left.updatedAt));
  }

  async delete(followUpId: string): Promise<void> {
    this.writeQueue = this.writeQueue.then(async () => {
      const store = await this.readStore();
      const followUps = store.followUps.filter((current) => current.followUpId !== followUpId);
      await this.writeStore({ followUps });
    });

    return this.writeQueue;
  }

  private async readStore(): Promise<PersistedFollowUpStore> {
    try {
      const raw = await readFile(storagePath, "utf8");
      const parsed = JSON.parse(raw) as Partial<PersistedFollowUpStore>;

      return {
        followUps: Array.isArray(parsed.followUps) ? parsed.followUps : [],
      };
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === "ENOENT") {
        return createEmptyStore();
      }

      throw error;
    }
  }

  private async writeStore(store: PersistedFollowUpStore): Promise<void> {
    await mkdir(storageDirectory, { recursive: true });
    await writeFile(storagePath, JSON.stringify(store, null, 2), "utf8");
  }
}

const globalRepository = new FileFollowUpRepository();

export function getFollowUpRepository(): FollowUpRepository {
  return globalRepository;
}