import { NextRequest, NextResponse } from "next/server";
import { createChatCompletion } from "@/core/chat/application/use-cases/create-chat-completion";
import { CookieCurrentSessionProvider } from "@/core/auth/infrastructure/cookie-current-session";
import { getAuthRepository } from "@/core/auth/infrastructure/file-auth-repository";
import { createAnthropicChatModel } from "@/core/chat/infrastructure/anthropic-chat-model";
import { saveChatTurn } from "@/core/conversations/application/use-cases/save-chat-turn";
import { getConversationRepository } from "@/core/conversations/infrastructure/file-conversation-repository";
import { getBookingIntakeRepository } from "@/core/booking/infrastructure/file-booking-intake-repository";
import { getLeadRepository } from "@/core/leads/infrastructure/file-lead-repository";
import { getFollowUpRepository } from "@/core/follow-up/infrastructure/file-follow-up-repository";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  const body = (await request.json()) as {
    message?: unknown;
    conversationId?: unknown;
    messageHistory?: unknown;
  };
  const conversationId = body.conversationId === null ? undefined : body.conversationId;

  if (typeof body.message !== "string" || body.message.trim() === "") {
    return NextResponse.json({ error: "message must be a non-empty string." }, { status: 400 });
  }

  if (conversationId !== undefined && typeof conversationId !== "string") {
    return NextResponse.json({ error: "conversationId must be a string when provided." }, { status: 400 });
  }

  if (
    body.messageHistory !== undefined &&
    (!Array.isArray(body.messageHistory) ||
      body.messageHistory.some(
        (entry) =>
          typeof entry !== "object" ||
          entry === null ||
          ((entry as { role?: unknown }).role !== "user" && (entry as { role?: unknown }).role !== "assistant") ||
          typeof (entry as { content?: unknown }).content !== "string",
      ))
  ) {
    return NextResponse.json({ error: "messageHistory must be an array of user/assistant messages when provided." }, { status: 400 });
  }

  try {
    const sessionProvider = new CookieCurrentSessionProvider(request, getAuthRepository());
    const session = await sessionProvider.getCurrentSession();

    if (!session.isAuthenticated) {
      const completion = await createChatCompletion(body.message, {
        chatModel: createAnthropicChatModel(),
        conversationHistory: (body.messageHistory as Array<{ role: "user" | "assistant"; content: string }> | undefined) ?? [
          { role: "user", content: body.message },
        ],
        qualificationTools: {
          leadRepository: getLeadRepository(),
          followUpRepository: getFollowUpRepository(),
          userId: null,
          conversationId: null,
        },
        bookingTools: {
          bookingIntakeRepository: getBookingIntakeRepository(),
          leadRepository: getLeadRepository(),
          followUpRepository: getFollowUpRepository(),
          userId: null,
          conversationId: null,
        },
        userContext: {
          username: null,
        },
      });

      return NextResponse.json({
        reply: completion.content,
        source: completion.source,
      });
    }

    const result = await saveChatTurn(body.message, session.userId, conversationId, {
      conversationRepository: getConversationRepository(),
      chatModel: createAnthropicChatModel(),
      leadRepository: getLeadRepository(),
      bookingIntakeRepository: getBookingIntakeRepository(),
      followUpRepository: getFollowUpRepository(),
      username: session.username,
    });

    return NextResponse.json({
      conversationId: result.conversation.conversationId,
      reply: result.completion.content,
      source: result.completion.source,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown server error.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}