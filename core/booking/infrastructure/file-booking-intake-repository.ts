import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

import type { BookingIntakeRepository } from "@/core/booking/application/ports/booking-intake-repository";
import type { BookingIntakeRecord } from "@/core/booking/domain/booking-intake";

type PersistedBookingStore = {
  intakes: BookingIntakeRecord[];
};

const storageDirectory = path.join(process.cwd(), ".data");
const storagePath = path.join(storageDirectory, "booking-intakes.json");

function createEmptyStore(): PersistedBookingStore {
  return { intakes: [] };
}

class FileBookingIntakeRepository implements BookingIntakeRepository {
  private writeQueue: Promise<void> = Promise.resolve();

  async save(record: BookingIntakeRecord): Promise<void> {
    this.writeQueue = this.writeQueue.then(async () => {
      const store = await this.readStore();
      const intakes = store.intakes.filter((current) => current.intakeId !== record.intakeId);
      intakes.push(record);
      await this.writeStore({ intakes });
    });

    return this.writeQueue;
  }

  async getById(intakeId: string): Promise<BookingIntakeRecord | null> {
    const store = await this.readStore();
    return store.intakes.find((record) => record.intakeId === intakeId) ?? null;
  }

  async listAll(): Promise<BookingIntakeRecord[]> {
    const store = await this.readStore();
    return [...store.intakes].sort((left, right) => right.updatedAt.localeCompare(left.updatedAt));
  }

  async delete(intakeId: string): Promise<void> {
    this.writeQueue = this.writeQueue.then(async () => {
      const store = await this.readStore();
      const intakes = store.intakes.filter((current) => current.intakeId !== intakeId);
      await this.writeStore({ intakes });
    });

    return this.writeQueue;
  }

  private async readStore(): Promise<PersistedBookingStore> {
    try {
      const raw = await readFile(storagePath, "utf8");
      const parsed = JSON.parse(raw) as Partial<PersistedBookingStore>;

      return {
        intakes: Array.isArray(parsed.intakes) ? parsed.intakes : [],
      };
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === "ENOENT") {
        return createEmptyStore();
      }

      throw error;
    }
  }

  private async writeStore(store: PersistedBookingStore): Promise<void> {
    await mkdir(storageDirectory, { recursive: true });
    await writeFile(storagePath, JSON.stringify(store, null, 2), "utf8");
  }
}

const globalRepository = new FileBookingIntakeRepository();

export function getBookingIntakeRepository(): BookingIntakeRepository {
  return globalRepository;
}