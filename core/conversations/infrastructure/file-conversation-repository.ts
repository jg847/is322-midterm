import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

import type { ConversationRepository } from "@/core/conversations/application/ports/conversation-repository";
import type { Conversation } from "@/core/conversations/domain/conversation";

type PersistedConversationStore = {
  conversations: Conversation[];
};

const storageDirectory = path.join(process.cwd(), ".data");
const storagePath = path.join(storageDirectory, "conversations.json");

function createEmptyStore(): PersistedConversationStore {
  return { conversations: [] };
}

class FileConversationRepository implements ConversationRepository {
  private writeQueue: Promise<void> = Promise.resolve();

  async getById(conversationId: string): Promise<Conversation | null> {
    const store = await this.readStore();
    return store.conversations.find((conversation) => conversation.conversationId === conversationId) ?? null;
  }

  async listAll(): Promise<Conversation[]> {
    const store = await this.readStore();
    return [...store.conversations];
  }

  async listByUserId(userId: string): Promise<Conversation[]> {
    const store = await this.readStore();
    return store.conversations.filter((conversation) => conversation.userId === userId);
  }

  async save(conversation: Conversation): Promise<void> {
    this.writeQueue = this.writeQueue.then(async () => {
      const store = await this.readStore();
      const nextConversations = store.conversations.filter(
        (current) => current.conversationId !== conversation.conversationId,
      );

      nextConversations.push(conversation);

      await this.writeStore({ conversations: nextConversations });
    });

    return this.writeQueue;
  }

  async delete(conversationId: string): Promise<void> {
    this.writeQueue = this.writeQueue.then(async () => {
      const store = await this.readStore();
      const nextConversations = store.conversations.filter(
        (current) => current.conversationId !== conversationId,
      );

      await this.writeStore({ conversations: nextConversations });
    });

    return this.writeQueue;
  }

  private async readStore(): Promise<PersistedConversationStore> {
    try {
      const raw = await readFile(storagePath, "utf8");
      const parsed = JSON.parse(raw) as Partial<PersistedConversationStore>;

      if (!parsed.conversations || !Array.isArray(parsed.conversations)) {
        return createEmptyStore();
      }

      return {
        conversations: parsed.conversations,
      };
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === "ENOENT") {
        return createEmptyStore();
      }

      throw error;
    }
  }

  private async writeStore(store: PersistedConversationStore): Promise<void> {
    await mkdir(storageDirectory, { recursive: true });
    await writeFile(storagePath, JSON.stringify(store, null, 2), "utf8");
  }
}

const globalRepository = new FileConversationRepository();

export function getConversationRepository(): ConversationRepository {
  return globalRepository;
}