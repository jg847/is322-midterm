import type { ChatModel } from "@/core/chat/application/ports/chat-model";
import type { BookingIntakeRepository } from "@/core/booking/application/ports/booking-intake-repository";
import { createChatCompletion, type ChatCompletion } from "@/core/chat/application/use-cases/create-chat-completion";
import type { FollowUpRepository } from "@/core/follow-up/application/ports/follow-up-repository";
import type { LeadRepository } from "@/core/leads/application/ports/lead-repository";
import {
  appendConversationMessage,
  createConversation,
  createConversationTitleFromMessage,
  type Conversation,
} from "@/core/conversations/domain/conversation";

import type { ConversationRepository } from "../ports/conversation-repository";

export type SaveChatTurnDependencies = {
  conversationRepository: ConversationRepository;
  chatModel: ChatModel | null;
  leadRepository: LeadRepository;
  bookingIntakeRepository: BookingIntakeRepository;
  followUpRepository: FollowUpRepository;
  username?: string | null;
};

export type SaveChatTurnResult = {
  conversation: Conversation;
  completion: ChatCompletion;
};

export async function saveChatTurn(
  message: string,
  userId: string,
  conversationId: string | undefined,
  dependencies: SaveChatTurnDependencies,
): Promise<SaveChatTurnResult> {
  const existingConversation = conversationId
    ? await dependencies.conversationRepository.getById(conversationId)
    : null;

  const baseConversation =
    existingConversation && existingConversation.userId === userId
      ? existingConversation
      : createConversation(userId, createConversationTitleFromMessage(message));

  const withUserMessage = appendConversationMessage(baseConversation, {
    role: "user",
    content: message,
  });

  const completion = await createChatCompletion(message, {
    chatModel: dependencies.chatModel,
    conversationHistory: withUserMessage.messages.map((entry) => ({
      role: entry.role,
      content: entry.content,
    })),
    qualificationTools: {
      leadRepository: dependencies.leadRepository,
      followUpRepository: dependencies.followUpRepository,
      userId,
      conversationId: withUserMessage.conversationId,
    },
    bookingTools: {
      bookingIntakeRepository: dependencies.bookingIntakeRepository,
      leadRepository: dependencies.leadRepository,
      followUpRepository: dependencies.followUpRepository,
      userId,
      conversationId: withUserMessage.conversationId,
    },
    userContext: {
      username: dependencies.username ?? null,
    },
  });

  const withAssistantMessage = appendConversationMessage(withUserMessage, {
    role: "assistant",
    content: completion.content,
  });

  await dependencies.conversationRepository.save(withAssistantMessage);

  return {
    conversation: withAssistantMessage,
    completion,
  };
}