import type { Conversation } from "@/core/conversations/domain/conversation";

import type { ConversationRepository } from "../ports/conversation-repository";

export async function loadConversation(
  conversationId: string,
  userId: string,
  conversationRepository: ConversationRepository,
): Promise<Conversation | null> {
  const conversation = await conversationRepository.getById(conversationId);

  if (!conversation || conversation.userId !== userId) {
    return null;
  }

  return conversation;
}