export type ConversationMessage = {
  id: string;
  role: "user" | "assistant";
  content: string;
  createdAt: string;
};

export type ConversationStatus = "active" | "archived";

export type Conversation = {
  conversationId: string;
  userId: string;
  title: string;
  status: ConversationStatus;
  createdAt: string;
  updatedAt: string;
  messages: ConversationMessage[];
};

export type ConversationSummary = Pick<
  Conversation,
  "conversationId" | "title" | "status" | "updatedAt"
>;

function nowIso(now: Date = new Date()): string {
  return now.toISOString();
}

export function createConversationTitleFromMessage(message: string): string {
  const normalized = message.trim().replace(/\s+/g, " ");
  if (!normalized) {
    return "New conversation";
  }

  return normalized.length <= 60 ? normalized : `${normalized.slice(0, 57)}...`;
}

export function createConversation(userId: string, title: string, now: Date = new Date()): Conversation {
  const createdAt = nowIso(now);

  return {
    conversationId: crypto.randomUUID(),
    userId,
    title,
    status: "active",
    createdAt,
    updatedAt: createdAt,
    messages: [],
  };
}

export function appendConversationMessage(
  conversation: Conversation,
  message: Omit<ConversationMessage, "id" | "createdAt">,
  now: Date = new Date(),
): Conversation {
  const createdAt = nowIso(now);

  return {
    ...conversation,
    status: "active",
    updatedAt: createdAt,
    messages: [
      ...conversation.messages,
      {
        id: crypto.randomUUID(),
        createdAt,
        ...message,
      },
    ],
  };
}

export function toConversationSummary(conversation: Conversation): ConversationSummary {
  return {
    conversationId: conversation.conversationId,
    title: conversation.title,
    status: conversation.status,
    updatedAt: conversation.updatedAt,
  };
}