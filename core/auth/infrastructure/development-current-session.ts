import type {
  CurrentSession,
  CurrentSessionProvider,
} from "@/core/auth/application/ports/current-session";

const defaultSession: CurrentSession = {
  userId: "demo-user",
  email: null,
  username: null,
  isAuthenticated: false,
  role: "public",
};

export class DevelopmentCurrentSessionProvider implements CurrentSessionProvider {
  constructor(private readonly userId?: string | null) {}

  async getCurrentSession(): Promise<CurrentSession> {
    const resolvedUserId = this.userId?.trim();

    if (!resolvedUserId) {
      return defaultSession;
    }

    return {
      userId: resolvedUserId,
      email: null,
      username: null,
      isAuthenticated: true,
      role: "user",
    };
  }
}