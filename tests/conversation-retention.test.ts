import { describe, expect, it } from "vitest";

import type { ConversationRepository } from "@/core/conversations/application/ports/conversation-repository";
import { deleteConversation } from "@/core/conversations/application/use-cases/delete-conversation";
import { appendConversationMessage, createConversation, type Conversation } from "@/core/conversations/domain/conversation";

class InMemoryConversationRepository implements ConversationRepository {
  constructor(private readonly conversations: Conversation[] = []) {}

  async getById(conversationId: string): Promise<Conversation | null> {
    return this.conversations.find((conversation) => conversation.conversationId === conversationId) ?? null;
  }

  async listAll(): Promise<Conversation[]> {
    return [...this.conversations];
  }

  async listByUserId(userId: string): Promise<Conversation[]> {
    return this.conversations.filter((conversation) => conversation.userId === userId);
  }

  async save(conversation: Conversation): Promise<void> {
    const next = this.conversations.filter((current) => current.conversationId !== conversation.conversationId);
    next.push(conversation);
    this.conversations.splice(0, this.conversations.length, ...next);
  }

  async delete(conversationId: string): Promise<void> {
    const next = this.conversations.filter((current) => current.conversationId !== conversationId);
    this.conversations.splice(0, this.conversations.length, ...next);
  }
}

describe("conversation retention", () => {
  it("allows a user to delete their own saved conversation", async () => {
    const conversation = appendConversationMessage(
      createConversation("user-1", "Saved chat"),
      { role: "user", content: "Hello" },
    );
    const repository = new InMemoryConversationRepository([conversation]);

    await expect(deleteConversation(conversation.conversationId, "user-1", repository)).resolves.toBe(true);
    await expect(repository.getById(conversation.conversationId)).resolves.toBeNull();
  });

  it("does not allow a user to delete another user's conversation", async () => {
    const conversation = appendConversationMessage(
      createConversation("user-1", "Saved chat"),
      { role: "user", content: "Hello" },
    );
    const repository = new InMemoryConversationRepository([conversation]);

    await expect(deleteConversation(conversation.conversationId, "user-2", repository)).resolves.toBe(false);
    await expect(repository.getById(conversation.conversationId)).resolves.toEqual(conversation);
  });
});