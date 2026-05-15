import type { ConversationStatus } from "@/core/conversations/domain/conversation";

import type { ConversationRepository } from "../ports/conversation-repository";

export async function updateConversation(
  conversationId: string,
  userId: string,
  updates: { title?: string; status?: ConversationStatus },
  conversationRepository: ConversationRepository,
): Promise<boolean> {
  const conversation = await conversationRepository.getById(conversationId);

  if (!conversation || conversation.userId !== userId) {
    return false;
  }

  const nextTitle = typeof updates.title === "string" ? updates.title.trim() : conversation.title;

  if (!nextTitle) {
    throw new Error("Conversation title is required.");
  }

  await conversationRepository.save({
    ...conversation,
    title: nextTitle,
    status: updates.status ?? conversation.status,
    updatedAt: new Date().toISOString(),
  });

  return true;
}