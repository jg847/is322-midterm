import { createHash, randomInt } from "node:crypto";

import type { AuthRepository } from "@/core/auth/application/ports/auth-repository";
import type { VerificationEmailSender } from "@/core/auth/application/ports/verification-email-sender";
import { assertValidEmail, normalizeEmail } from "@/core/auth/domain/auth-email";
import type { VerificationChallengeRecord } from "@/core/auth/domain/auth-records";

type RequestSignInCodeResult = {
  email: string;
  expiresAt: string;
  previewCode: string | null;
  emailSent: boolean;
};

function nowIso(now: Date = new Date()): string {
  return now.toISOString();
}

function hashCode(code: string): string {
  return createHash("sha256").update(code).digest("hex");
}

function resolveCodeLifetimeMinutes(): number {
  const parsed = Number.parseInt(process.env.AUTH_VERIFICATION_CODE_TTL_MINUTES ?? "10", 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 10;
}

function shouldExposePreviewCode(): boolean {
  return process.env.NODE_ENV !== "production" || process.env.AUTH_SHOW_VERIFICATION_CODE === "true";
}

export async function requestSignInCode(
  email: string,
  authRepository: AuthRepository,
  verificationEmailSender?: VerificationEmailSender | null,
): Promise<RequestSignInCodeResult> {
  const normalizedEmail = normalizeEmail(email);
  assertValidEmail(normalizedEmail);

  const createdAt = nowIso();
  const expiresAt = new Date(Date.now() + resolveCodeLifetimeMinutes() * 60 * 1000).toISOString();
  const code = randomInt(0, 1_000_000).toString().padStart(6, "0");
  const previewCode = shouldExposePreviewCode() ? code : null;

  if (!verificationEmailSender && !previewCode) {
    throw new Error("Verification email delivery is not configured for this environment.");
  }

  const challenge: VerificationChallengeRecord = {
    challengeId: crypto.randomUUID(),
    email: normalizedEmail,
    codeHash: hashCode(code),
    createdAt,
    expiresAt,
    updatedAt: createdAt,
  };

  await authRepository.saveVerificationChallenge(challenge);

  if (verificationEmailSender) {
    await verificationEmailSender.sendVerificationCode({
      email: normalizedEmail,
      code,
      expiresAt,
    });
  }

  return {
    email: normalizedEmail,
    expiresAt,
    previewCode,
    emailSent: Boolean(verificationEmailSender),
  };
}