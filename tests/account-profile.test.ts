import { describe, expect, it } from "vitest";

import type { AuthRepository } from "@/core/auth/application/ports/auth-repository";
import { updateUserProfile } from "@/core/auth/application/use-cases/update-user-profile";
import type { AuthSessionRecord, AuthUser, VerificationChallengeRecord } from "@/core/auth/domain/auth-records";

class InMemoryAuthRepository implements AuthRepository {
  constructor(
    private readonly users: AuthUser[],
    private readonly sessions: AuthSessionRecord[] = [],
    private readonly verificationChallenges: VerificationChallengeRecord[] = [],
  ) {}

  async getUserById(userId: string): Promise<AuthUser | null> {
    return this.users.find((user) => user.userId === userId) ?? null;
  }

  async getUserByEmail(email: string): Promise<AuthUser | null> {
    return this.users.find((user) => user.email === email) ?? null;
  }

  async listUsers(): Promise<AuthUser[]> {
    return [...this.users];
  }

  async saveUser(user: AuthUser): Promise<void> {
    const next = this.users.filter((current) => current.userId !== user.userId);
    next.push(user);
    this.users.splice(0, this.users.length, ...next);
  }

  async deleteUser(userId: string): Promise<void> {
    const next = this.users.filter((user) => user.userId !== userId);
    this.users.splice(0, this.users.length, ...next);
  }

  async getSessionById(sessionId: string): Promise<AuthSessionRecord | null> {
    return this.sessions.find((session) => session.sessionId === sessionId) ?? null;
  }

  async saveSession(session: AuthSessionRecord): Promise<void> {
    const next = this.sessions.filter((current) => current.sessionId !== session.sessionId);
    next.push(session);
    this.sessions.splice(0, this.sessions.length, ...next);
  }

  async deleteSession(sessionId: string): Promise<void> {
    const next = this.sessions.filter((session) => session.sessionId !== sessionId);
    this.sessions.splice(0, this.sessions.length, ...next);
  }

  async deleteSessionsByUserId(userId: string): Promise<void> {
    const next = this.sessions.filter((session) => session.userId !== userId);
    this.sessions.splice(0, this.sessions.length, ...next);
  }

  async getVerificationChallengeByEmail(email: string): Promise<VerificationChallengeRecord | null> {
    return this.verificationChallenges.find((challenge) => challenge.email === email) ?? null;
  }

  async saveVerificationChallenge(challenge: VerificationChallengeRecord): Promise<void> {
    const next = this.verificationChallenges.filter((current) => current.email !== challenge.email);
    next.push(challenge);
    this.verificationChallenges.splice(0, this.verificationChallenges.length, ...next);
  }

  async deleteVerificationChallengeByEmail(email: string): Promise<void> {
    const next = this.verificationChallenges.filter((challenge) => challenge.email !== email);
    this.verificationChallenges.splice(0, this.verificationChallenges.length, ...next);
  }
}

describe("account profile updates", () => {
  it("updates the saved username for an authenticated user", async () => {
    const authRepository = new InMemoryAuthRepository([
      {
        userId: "user-1",
        email: "user@example.com",
        username: "user",
        role: "user",
        status: "active",
        createdAt: "2026-03-13T10:00:00.000Z",
        updatedAt: "2026-03-13T10:00:00.000Z",
      },
    ]);

    const updatedUser = await updateUserProfile("user-1", { username: "Jean Product" }, authRepository);

    expect(updatedUser?.username).toBe("Jean Product");
    expect((await authRepository.getUserById("user-1"))?.username).toBe("Jean Product");
  });

  it("rejects invalid usernames", async () => {
    const authRepository = new InMemoryAuthRepository([
      {
        userId: "user-1",
        email: "user@example.com",
        username: "user",
        role: "user",
        status: "active",
        createdAt: "2026-03-13T10:00:00.000Z",
        updatedAt: "2026-03-13T10:00:00.000Z",
      },
    ]);

    await expect(updateUserProfile("user-1", { username: "!" }, authRepository)).rejects.toThrow(
      "Username must be 2-32 characters and can include letters, numbers, spaces, periods, underscores, or hyphens.",
    );
  });
});