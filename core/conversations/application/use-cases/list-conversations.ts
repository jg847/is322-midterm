import { toConversationSummary, type ConversationSummary } from "@/core/conversations/domain/conversation";

import type { ConversationRepository } from "../ports/conversation-repository";

export async function listConversations(
  userId: string,
  conversationRepository: ConversationRepository,
): Promise<ConversationSummary[]> {
  const conversations = await conversationRepository.listByUserId(userId);

  return conversations
    .sort((left, right) => right.updatedAt.localeCompare(left.updatedAt))
    .map(toConversationSummary);
}