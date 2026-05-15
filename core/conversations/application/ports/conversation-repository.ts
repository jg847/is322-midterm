import type { Conversation } from "@/core/conversations/domain/conversation";

export interface ConversationRepository {
  getById(conversationId: string): Promise<Conversation | null>;
  listAll(): Promise<Conversation[]>;
  listByUserId(userId: string): Promise<Conversation[]>;
  save(conversation: Conversation): Promise<void>;
  delete(conversationId: string): Promise<void>;
}