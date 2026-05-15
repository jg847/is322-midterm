import { NextRequest, NextResponse } from "next/server";

import { CookieCurrentSessionProvider } from "@/core/auth/infrastructure/cookie-current-session";
import { getAuthRepository } from "@/core/auth/infrastructure/file-auth-repository";
import { listConversations } from "@/core/conversations/application/use-cases/list-conversations";
import { getConversationRepository } from "@/core/conversations/infrastructure/file-conversation-repository";

export const runtime = "nodejs";

export async function GET(request: NextRequest) {
  const sessionProvider = new CookieCurrentSessionProvider(request, getAuthRepository());
  const session = await sessionProvider.getCurrentSession();
  const conversations = session.isAuthenticated
    ? await listConversations(session.userId, getConversationRepository())
    : [];

  return NextResponse.json({
    currentUser: {
      userId: session.userId,
      email: session.email,
      username: session.username,
      isAuthenticated: session.isAuthenticated,
      role: session.role,
    },
    conversations,
  });
}