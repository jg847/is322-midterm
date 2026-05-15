import type { AuthRepository } from "@/core/auth/application/ports/auth-repository";
import type { AuthSessionRecord, AuthUser } from "@/core/auth/domain/auth-records";

type SignInResult = {
  user: AuthUser;
  session: AuthSessionRecord;
};

function nowIso(now: Date = new Date()): string {
  return now.toISOString();
}

function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

function assertValidEmail(email: string) {
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new Error("A valid email address is required.");
  }
}

export async function signInWithEmail(email: string, authRepository: AuthRepository): Promise<SignInResult> {
  const normalizedEmail = normalizeEmail(email);

  assertValidEmail(normalizedEmail);

  const existingUser = await authRepository.getUserByEmail(normalizedEmail);
  const timestamp = nowIso();

  const user: AuthUser = existingUser ?? {
    userId: crypto.randomUUID(),
    email: normalizedEmail,
    role: "user",
    status: "active",
    createdAt: timestamp,
    updatedAt: timestamp,
  };

  if (existingUser) {
    user.updatedAt = timestamp;
  }

  const session: AuthSessionRecord = {
    sessionId: crypto.randomUUID(),
    userId: user.userId,
    createdAt: timestamp,
    expiresAt: new Date(Date.now() + 1000 * 60 * 60 * 24 * 30).toISOString(),
  };

  await authRepository.saveUser(user);
  await authRepository.saveSession(session);

  return { user, session };
}