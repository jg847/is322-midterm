import type { AuthRepository } from "@/core/auth/application/ports/auth-repository";
import { assertValidEmail, getConfiguredOwnerAdminEmail, normalizeEmail } from "@/core/auth/domain/auth-email";
import { resolveStoredUsername } from "@/core/auth/domain/auth-username";
import type { AuthSessionRecord, AuthUser } from "@/core/auth/domain/auth-records";

type SignInWithVerifiedEmailResult = {
  user: AuthUser;
  session: AuthSessionRecord;
};

type SignInWithVerifiedEmailOptions = {
  suggestedUsername?: string | null;
};

function nowIso(now: Date = new Date()): string {
  return now.toISOString();
}

export async function signInWithVerifiedEmail(
  email: string,
  authRepository: AuthRepository,
  options: SignInWithVerifiedEmailOptions = {},
): Promise<SignInWithVerifiedEmailResult> {
  const normalizedEmail = normalizeEmail(email);
  assertValidEmail(normalizedEmail);

  const timestamp = nowIso();
  const configuredOwnerEmail = getConfiguredOwnerAdminEmail();
  const existingUser = await authRepository.getUserByEmail(normalizedEmail);
  const user: AuthUser = existingUser ?? {
    userId: crypto.randomUUID(),
    email: normalizedEmail,
    username: resolveStoredUsername(options.suggestedUsername ?? undefined, normalizedEmail),
    role: configuredOwnerEmail === normalizedEmail ? "owner_admin" : "user",
    status: "active",
    createdAt: timestamp,
    updatedAt: timestamp,
  };

  user.username = resolveStoredUsername(user.username ?? options.suggestedUsername ?? undefined, normalizedEmail);
  user.updatedAt = timestamp;

  if (configuredOwnerEmail) {
    const users = await authRepository.listUsers();

    for (const currentUser of users) {
      if (currentUser.role === "owner_admin" && currentUser.email !== configuredOwnerEmail) {
        await authRepository.saveUser({
          ...currentUser,
          role: "user",
          updatedAt: timestamp,
        });
      }
    }

    user.role = normalizedEmail === configuredOwnerEmail ? "owner_admin" : "user";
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