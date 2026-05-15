import { useMemo, useState, type FormEvent } from "react";

import { initialMessages, type ChatMessage, type ConversationPayload } from "@/components/chat-app-shared";

type UseChatSessionOptions = {
  refreshConversations: (nextActiveConversationId?: string | null) => Promise<void>;
};

export function useChatSession({ refreshConversations }: UseChatSessionOptions) {
  const [messages, setMessages] = useState<ChatMessage[]>(initialMessages);
  const [activeConversationId, setActiveConversationId] = useState<string | null>(null);
  const [input, setInput] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [isLoadingConversation, setIsLoadingConversation] = useState(false);

  const canSend = useMemo(() => input.trim().length > 0 && !isSending, [input, isSending]);

  async function loadConversation(conversationId: string) {
    if (conversationId === activeConversationId || isLoadingConversation) {
      return;
    }

    setIsLoadingConversation(true);

    try {
      const response = await fetch(`/api/conversations/${conversationId}`, {
        method: "GET",
        cache: "no-store",
      });

      const payload = (await response.json()) as {
        conversation?: ConversationPayload;
        error?: string;
      };

      if (!response.ok || !payload.conversation) {
        throw new Error(payload.error ?? "Unable to load that conversation.");
      }

      setActiveConversationId(payload.conversation.conversationId);
      setMessages(payload.conversation.messages);
    } catch (error) {
      const content = error instanceof Error ? error.message : "Unable to load that conversation.";

      setMessages((current) => [
        ...current,
        {
          id: crypto.randomUUID(),
          role: "assistant",
          content,
        },
      ]);
    } finally {
      setIsLoadingConversation(false);
    }
  }

  async function deleteConversation(conversationId: string) {
    const wasActive = conversationId === activeConversationId;

    try {
      const response = await fetch(`/api/conversations/${conversationId}`, {
        method: "DELETE",
      });

      const payload = (await response.json()) as {
        deleted?: boolean;
        error?: string;
      };

      if (!response.ok || !payload.deleted) {
        throw new Error(payload.error ?? "Unable to delete that conversation.");
      }

      if (wasActive) {
        startNewConversation();
        await refreshConversations(null);
        return;
      }

      await refreshConversations(activeConversationId);
    } catch (error) {
      const content = error instanceof Error ? error.message : "Unable to delete that conversation.";

      setMessages((current) => [
        ...current,
        {
          id: crypto.randomUUID(),
          role: "assistant",
          content,
        },
      ]);
    }
  }

  async function updateConversation(conversationId: string, updates: { title?: string; status?: "active" | "archived" }) {
    const response = await fetch(`/api/conversations/${conversationId}`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(updates),
    });

    const payload = (await response.json()) as { updated?: boolean; error?: string };

    if (!response.ok || !payload.updated) {
      throw new Error(payload.error ?? "Unable to update that conversation.");
    }

    if (updates.status === "archived" && conversationId === activeConversationId) {
      startNewConversation();
      await refreshConversations(null);
      return;
    }

    await refreshConversations(activeConversationId);
  }

  function startNewConversation() {
    setActiveConversationId(null);
    setMessages(initialMessages);
  }

  async function sendMessage(text?: string) {
    const nextInput = (text ?? input).trim();
    if (!nextInput || isSending) {
      return;
    }

    const userMessage: ChatMessage = {
      id: crypto.randomUUID(),
      role: "user",
      content: nextInput,
    };

    setMessages((current) => [...current, userMessage]);
    setInput("");
    setIsSending(true);

    try {
      const requestBody: {
        message: string;
        conversationId?: string;
        messageHistory: Array<{ role: "user" | "assistant"; content: string }>;
      } = {
        message: nextInput,
        messageHistory: [...messages, userMessage].map((message) => ({
          role: message.role,
          content: message.content,
        })),
      };

      if (activeConversationId) {
        requestBody.conversationId = activeConversationId;
      }

      const response = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(requestBody),
      });

      const payload = (await response.json()) as {
        conversationId?: string;
        reply?: string;
        error?: string;
      };

      if (payload.conversationId) {
        setActiveConversationId(payload.conversationId);
        await refreshConversations(payload.conversationId);
      }

      setMessages((current) => [
        ...current,
        {
          id: crypto.randomUUID(),
          role: "assistant",
          content: payload.reply ?? payload.error ?? "The server returned an empty response.",
        },
      ]);
    } catch {
      setMessages((current) => [
        ...current,
        {
          id: crypto.randomUUID(),
          role: "assistant",
          content: "The request failed before the chat API could respond.",
        },
      ]);
    } finally {
      setIsSending(false);
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    await sendMessage();
  }

  return {
    messages,
    activeConversationId,
    input,
    isSending,
    isLoadingConversation,
    canSend,
    setInput,
    setMessages,
    setActiveConversationId,
    loadConversation,
    deleteConversation,
    updateConversation,
    startNewConversation,
    sendMessage,
    handleSubmit,
  };
}