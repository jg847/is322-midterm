export type RetentionPolicy = {
  conversationMaxAgeDays: number;
  closedLeadMaxAgeDays: number;
  closedBookingMaxAgeDays: number;
  closedFollowUpMaxAgeDays: number;
};

const defaultRetentionPolicy: RetentionPolicy = {
  conversationMaxAgeDays: 365,
  closedLeadMaxAgeDays: 180,
  closedBookingMaxAgeDays: 180,
  closedFollowUpMaxAgeDays: 180,
};

function parsePositiveInteger(value: string | undefined, fallback: number): number {
  if (!value?.trim()) {
    return fallback;
  }

  const parsed = Number.parseInt(value, 10);

  return Number.isInteger(parsed) && parsed > 0 ? parsed : fallback;
}

export function resolveRetentionPolicy(environment: NodeJS.ProcessEnv = process.env): RetentionPolicy {
  return {
    conversationMaxAgeDays: parsePositiveInteger(
      environment.RETENTION_CONVERSATION_MAX_AGE_DAYS,
      defaultRetentionPolicy.conversationMaxAgeDays,
    ),
    closedLeadMaxAgeDays: parsePositiveInteger(
      environment.RETENTION_CLOSED_LEAD_MAX_AGE_DAYS,
      defaultRetentionPolicy.closedLeadMaxAgeDays,
    ),
    closedBookingMaxAgeDays: parsePositiveInteger(
      environment.RETENTION_CLOSED_BOOKING_MAX_AGE_DAYS,
      defaultRetentionPolicy.closedBookingMaxAgeDays,
    ),
    closedFollowUpMaxAgeDays: parsePositiveInteger(
      environment.RETENTION_CLOSED_FOLLOW_UP_MAX_AGE_DAYS,
      defaultRetentionPolicy.closedFollowUpMaxAgeDays,
    ),
  };
}