import type { ConversationRepository } from "@/core/conversations/application/ports/conversation-repository";

export async function deleteConversation(
  conversationId: string,
  userId: string,
  conversationRepository: ConversationRepository,
): Promise<boolean> {
  const conversation = await conversationRepository.getById(conversationId);

  if (!conversation || conversation.userId !== userId) {
    return false;
  }

  await conversationRepository.delete(conversationId);
  return true;
}