export function getConversationDisclosure(isAuthenticated: boolean): string {
  return isAuthenticated
    ? "Signed-in chat history is stored on this deployment so conversations can be restored later, and sign-in now uses a one-time verification code for the email address you provide."
    : "Anonymous chat works immediately and is not attached to an account unless you verify an email address and save future history.";
}

export function getOperationalDisclosure(): string {
  return "Lead qualifications and booking requests are stored on this deployment so the owner/admin can review and follow up on them.";
}

export function getProviderDisclosure(): string {
  return "If ANTHROPIC_API_KEY is configured and a request falls through deterministic tools, the prompt may be sent to Anthropic for provider-backed reply generation.";
}

export function getRetentionDisclosure(): string {
  return "Signed-in users can export or delete their saved account data, delete saved conversations, lead qualifications, and booking requests, and this deployment can run an automated retention cleanup job for stale saved conversations plus closed lead, booking, and follow-up records.";
}

export function getTrustDisclosureLines(isAuthenticated: boolean): string[] {
  return [
    getConversationDisclosure(isAuthenticated),
    getOperationalDisclosure(),
    getProviderDisclosure(),
    getRetentionDisclosure(),
  ];
}