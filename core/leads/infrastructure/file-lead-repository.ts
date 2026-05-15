import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

import type { LeadRepository } from "@/core/leads/application/ports/lead-repository";
import type { LeadQualificationRecord } from "@/core/leads/domain/lead";

type PersistedLeadStore = {
  leads: LeadQualificationRecord[];
};

const storageDirectory = path.join(process.cwd(), ".data");
const storagePath = path.join(storageDirectory, "leads.json");

function createEmptyStore(): PersistedLeadStore {
  return { leads: [] };
}

class FileLeadRepository implements LeadRepository {
  private writeQueue: Promise<void> = Promise.resolve();

  async save(record: LeadQualificationRecord): Promise<void> {
    this.writeQueue = this.writeQueue.then(async () => {
      const store = await this.readStore();
      const leads = store.leads.filter((current) => current.leadId !== record.leadId);
      leads.push(record);
      await this.writeStore({ leads });
    });

    return this.writeQueue;
  }

  async getById(leadId: string): Promise<LeadQualificationRecord | null> {
    const store = await this.readStore();
    return store.leads.find((record) => record.leadId === leadId) ?? null;
  }

  async listAll(): Promise<LeadQualificationRecord[]> {
    const store = await this.readStore();
    return [...store.leads].sort((left, right) => right.updatedAt.localeCompare(left.updatedAt));
  }

  async listByUserId(userId: string): Promise<LeadQualificationRecord[]> {
    const leads = await this.listAll();
    return leads.filter((lead) => lead.userId === userId);
  }

  async delete(leadId: string): Promise<void> {
    this.writeQueue = this.writeQueue.then(async () => {
      const store = await this.readStore();
      const leads = store.leads.filter((current) => current.leadId !== leadId);
      await this.writeStore({ leads });
    });

    return this.writeQueue;
  }

  private async readStore(): Promise<PersistedLeadStore> {
    try {
      const raw = await readFile(storagePath, "utf8");
      const parsed = JSON.parse(raw) as Partial<PersistedLeadStore>;

      return {
        leads: Array.isArray(parsed.leads) ? parsed.leads : [],
      };
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === "ENOENT") {
        return createEmptyStore();
      }

      throw error;
    }
  }

  private async writeStore(store: PersistedLeadStore): Promise<void> {
    await mkdir(storageDirectory, { recursive: true });
    await writeFile(storagePath, JSON.stringify(store, null, 2), "utf8");
  }
}

const globalRepository = new FileLeadRepository();

export function getLeadRepository(): LeadRepository {
  return globalRepository;
}