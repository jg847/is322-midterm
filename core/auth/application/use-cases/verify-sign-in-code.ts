import type { AuthRepository } from "@/core/auth/application/ports/auth-repository";
import { assertValidEmail, normalizeEmail } from "@/core/auth/domain/auth-email";
import type { AuthSessionRecord, AuthUser } from "@/core/auth/domain/auth-records";
import { createHash } from "node:crypto";
import { signInWithVerifiedEmail } from "@/core/auth/application/use-cases/sign-in-with-verified-email";

type VerifySignInCodeResult = {
  user: AuthUser;
  session: AuthSessionRecord;
};

function nowIso(now: Date = new Date()): string {
  return now.toISOString();
}

function hashCode(code: string): string {
  return createHash("sha256").update(code).digest("hex");
}

export async function verifySignInCode(
  email: string,
  code: string,
  authRepository: AuthRepository,
): Promise<VerifySignInCodeResult> {
  const normalizedEmail = normalizeEmail(email);
  const normalizedCode = code.trim();

  assertValidEmail(normalizedEmail);

  if (!/^\d{6}$/.test(normalizedCode)) {
    throw new Error("A valid 6-digit verification code is required.");
  }

  const challenge = await authRepository.getVerificationChallengeByEmail(normalizedEmail);

  if (!challenge) {
    throw new Error("No verification code is pending for that email.");
  }

  if (new Date(challenge.expiresAt).getTime() <= Date.now()) {
    await authRepository.deleteVerificationChallengeByEmail(normalizedEmail);
    throw new Error("That verification code has expired. Request a new one.");
  }

  if (challenge.codeHash !== hashCode(normalizedCode)) {
    throw new Error("That verification code is invalid.");
  }

  const { user, session } = await signInWithVerifiedEmail(normalizedEmail, authRepository);
  await authRepository.deleteVerificationChallengeByEmail(normalizedEmail);

  return { user, session };
}