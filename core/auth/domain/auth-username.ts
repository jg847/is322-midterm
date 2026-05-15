import { normalizeEmail } from "@/core/auth/domain/auth-email";

const usernamePattern = /^[A-Za-z0-9][A-Za-z0-9 ._-]{1,31}$/;

export function normalizeUsername(username: string): string {
  return username.trim().replace(/\s+/g, " ");
}

export function assertValidUsername(username: string): void {
  const normalizedUsername = normalizeUsername(username);

  if (!usernamePattern.test(normalizedUsername)) {
    throw new Error("Username must be 2-32 characters and can include letters, numbers, spaces, periods, underscores, or hyphens.");
  }
}

export function deriveUsernameFromEmail(email: string): string {
  const normalizedEmail = normalizeEmail(email);
  const emailLocalPart = normalizedEmail.split("@")[0] ?? "member";
  const collapsed = emailLocalPart.replace(/[._-]+/g, " ").trim();
  const candidate = normalizeUsername(collapsed || emailLocalPart || "member").slice(0, 32);

  return candidate.length >= 2 ? candidate : "member";
}

export function resolveStoredUsername(username: string | undefined, email: string): string {
  const normalizedUsername = username ? normalizeUsername(username) : "";

  if (normalizedUsername && usernamePattern.test(normalizedUsername)) {
    return normalizedUsername;
  }

  return deriveUsernameFromEmail(email);
}