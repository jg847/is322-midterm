import { describe, expect, it, vi } from "vitest";

import type { AuthRepository } from "@/core/auth/application/ports/auth-repository";
import type { VerificationEmailSender } from "@/core/auth/application/ports/verification-email-sender";
import { requestSignInCode } from "@/core/auth/application/use-cases/request-sign-in-code";
import { verifySignInCode } from "@/core/auth/application/use-cases/verify-sign-in-code";
import type { AuthSessionRecord, AuthUser, VerificationChallengeRecord } from "@/core/auth/domain/auth-records";

class InMemoryAuthRepository implements AuthRepository {
  constructor(
    private readonly users: AuthUser[] = [],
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

describe("auth verification flow", () => {
  it("sends a verification email when a sender is configured", async () => {
    const authRepository = new InMemoryAuthRepository();
    const emailSender: VerificationEmailSender = {
      sendVerificationCode: vi.fn(async () => undefined),
    };

    const result = await requestSignInCode("jg847@njit.edu", authRepository, emailSender);

    expect(result.emailSent).toBe(true);
    expect(emailSender.sendVerificationCode).toHaveBeenCalledWith(
      expect.objectContaining({
        email: "jg847@njit.edu",
      }),
    );
  });

  it("requests a verification code and stores a pending challenge", async () => {
    const authRepository = new InMemoryAuthRepository();

    const result = await requestSignInCode("jg847@njit.edu", authRepository);

    expect(result.email).toBe("jg847@njit.edu");
    expect(result.previewCode).toMatch(/^\d{6}$/);
    await expect(authRepository.getVerificationChallengeByEmail("jg847@njit.edu")).resolves.toMatchObject({
      email: "jg847@njit.edu",
    });
  });

  it("verifies the code, creates a session, and promotes the configured owner email", async () => {
    vi.stubEnv("OWNER_ADMIN_EMAIL", "jg847@njit.edu");

    const authRepository = new InMemoryAuthRepository([
      {
        userId: "old-owner",
        email: "owner@example.com",
        role: "owner_admin",
        status: "active",
        createdAt: "2026-03-13T10:00:00.000Z",
        updatedAt: "2026-03-13T10:00:00.000Z",
      },
      {
        userId: "jg-user",
        email: "jg847@njit.edu",
        role: "user",
        status: "active",
        createdAt: "2026-03-13T10:00:00.000Z",
        updatedAt: "2026-03-13T10:00:00.000Z",
      },
    ]);
    const request = await requestSignInCode("jg847@njit.edu", authRepository);

    const result = await verifySignInCode("jg847@njit.edu", request.previewCode!, authRepository);

    expect(result.user.role).toBe("owner_admin");
  expect(result.user.username).toBe("jg847");
    expect((await authRepository.getUserByEmail("owner@example.com"))?.role).toBe("user");
    expect(await authRepository.getVerificationChallengeByEmail("jg847@njit.edu")).toBeNull();
    expect((await authRepository.listUsers()).find((user) => user.email === "jg847@njit.edu")?.role).toBe("owner_admin");
    vi.unstubAllEnvs();
  });

  it("rejects an invalid verification code", async () => {
    const authRepository = new InMemoryAuthRepository();
    await requestSignInCode("jg847@njit.edu", authRepository);

    await expect(verifySignInCode("jg847@njit.edu", "000000", authRepository)).rejects.toThrow(
      "That verification code is invalid.",
    );
  });
});