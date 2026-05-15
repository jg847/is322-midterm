import type { NextRequest } from "next/server";

import type {
  CurrentSession,
  CurrentSessionProvider,
} from "@/core/auth/application/ports/current-session";
import type { AuthRepository } from "@/core/auth/application/ports/auth-repository";

export const AUTH_SESSION_COOKIE = "ai_chatbot_session";

const publicSession: CurrentSession = {
  userId: "public",
  email: null,
  username: null,
  isAuthenticated: false,
  role: "public",
};

export class CookieCurrentSessionProvider implements CurrentSessionProvider {
  constructor(
    private readonly request: NextRequest,
    private readonly authRepository: AuthRepository,
  ) {}

  async getCurrentSession(): Promise<CurrentSession> {
    const sessionId = this.request.cookies.get(AUTH_SESSION_COOKIE)?.value;

    if (!sessionId) {
      return publicSession;
    }

    const session = await this.authRepository.getSessionById(sessionId);

    if (!session || new Date(session.expiresAt).getTime() <= Date.now()) {
      return publicSession;
    }

    const user = await this.authRepository.getUserById(session.userId);

    if (!user || user.status !== "active") {
      return publicSession;
    }

    return {
      userId: user.userId,
      email: user.email,
      username: user.username ?? null,
      isAuthenticated: true,
      role: user.role,
    };
  }
}