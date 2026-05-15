export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export function assertValidEmail(email: string) {
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new Error("A valid email address is required.");
  }
}

export function getConfiguredOwnerAdminEmail(): string | null {
  const configured = process.env.OWNER_ADMIN_EMAIL?.trim().toLowerCase();
  return configured ? configured : null;
}

export function isConfiguredOwnerAdminEmail(email: string): boolean {
  const configured = getConfiguredOwnerAdminEmail();
  return configured !== null && normalizeEmail(email) === configured;
}