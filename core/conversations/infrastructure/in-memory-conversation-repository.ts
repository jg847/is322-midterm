import type { ConversationRepository } from "@/core/conversations/application/ports/conversation-repository";
import type { Conversation } from "@/core/conversations/domain/conversation";

class InMemoryConversationRepository implements ConversationRepository {
  private readonly conversations = new Map<string, Conversation>();

  async getById(conversationId: string): Promise<Conversation | null> {
    return this.conversations.get(conversationId) ?? null;
  }

  async listAll(): Promise<Conversation[]> {
    return [...this.conversations.values()];
  }

  async listByUserId(userId: string): Promise<Conversation[]> {
    return [...this.conversations.values()].filter((conversation) => conversation.userId === userId);
  }

  async save(conversation: Conversation): Promise<void> {
    this.conversations.set(conversation.conversationId, conversation);
  }

  async delete(conversationId: string): Promise<void> {
    this.conversations.delete(conversationId);
  }
}

const globalRepository = new InMemoryConversationRepository();

export function getConversationRepository(): ConversationRepository {
  return globalRepository;
}