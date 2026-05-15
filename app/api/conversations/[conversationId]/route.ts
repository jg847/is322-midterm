import { NextRequest, NextResponse } from "next/server";

import { CookieCurrentSessionProvider } from "@/core/auth/infrastructure/cookie-current-session";
import { getAuthRepository } from "@/core/auth/infrastructure/file-auth-repository";
import { deleteConversation } from "@/core/conversations/application/use-cases/delete-conversation";
import { loadConversation } from "@/core/conversations/application/use-cases/load-conversation";
import { updateConversation } from "@/core/conversations/application/use-cases/update-conversation";
import { getConversationRepository } from "@/core/conversations/infrastructure/file-conversation-repository";

export const runtime = "nodejs";

type RouteContext = {
  params: Promise<{
    conversationId: string;
  }>;
};

export async function GET(request: NextRequest, context: RouteContext) {
  const { conversationId } = await context.params;
  const sessionProvider = new CookieCurrentSessionProvider(request, getAuthRepository());
  const session = await sessionProvider.getCurrentSession();

  if (!session.isAuthenticated) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  const conversation = await loadConversation(
    conversationId,
    session.userId,
    getConversationRepository(),
  );

  if (!conversation) {
    return NextResponse.json({ error: "Conversation not found." }, { status: 404 });
  }

  return NextResponse.json({ conversation });
}

export async function DELETE(request: NextRequest, context: RouteContext) {
  const { conversationId } = await context.params;
  const sessionProvider = new CookieCurrentSessionProvider(request, getAuthRepository());
  const session = await sessionProvider.getCurrentSession();

  if (!session.isAuthenticated) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  const deleted = await deleteConversation(
    conversationId,
    session.userId,
    getConversationRepository(),
  );

  if (!deleted) {
    return NextResponse.json({ error: "Conversation not found." }, { status: 404 });
  }

  return NextResponse.json({ deleted: true, conversationId });
}

export async function PATCH(request: NextRequest, context: RouteContext) {
  const { conversationId } = await context.params;
  const sessionProvider = new CookieCurrentSessionProvider(request, getAuthRepository());
  const session = await sessionProvider.getCurrentSession();

  if (!session.isAuthenticated) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  const body = (await request.json()) as { title?: unknown; status?: unknown };
  const nextTitle = typeof body.title === "string" ? body.title : undefined;
  const nextStatus = body.status === "active" || body.status === "archived" ? body.status : undefined;

  if (nextTitle === undefined && nextStatus === undefined) {
    return NextResponse.json({ error: "A title or status update is required." }, { status: 400 });
  }

  try {
    const updated = await updateConversation(
      conversationId,
      session.userId,
      { title: nextTitle, status: nextStatus },
      getConversationRepository(),
    );

    if (!updated) {
      return NextResponse.json({ error: "Conversation not found." }, { status: 404 });
    }

    return NextResponse.json({ updated: true, conversationId });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to update conversation.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}