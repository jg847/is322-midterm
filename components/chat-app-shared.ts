import type { HomepageContent } from "@/core/publishing/domain/homepage-content";

export type ChatMessage = {
  id: string;
  role: "user" | "assistant";
  content: string;
};

export type ConversationSummary = {
  conversationId: string;
  title: string;
  status: "active" | "archived";
  updatedAt: string;
};

export type CurrentUser = {
  userId: string;
  email?: string | null;
  username?: string | null;
  isAuthenticated: boolean;
  role: "public" | "user" | "owner_admin";
};

export type SiteThemeSettings = {
  chatbotName: string;
  siteBackgroundColor: string;
  chatBackgroundColor: string;
  chatTextColor: string;
  accentColor: string;
  accentColorSecondary: string;
  fontPreset: "editorial" | "modern" | "mono";
  buttonStyle: "filled" | "soft" | "outline";
  radiusPreset: "small" | "medium" | "large";
  panelOpacity: number;
  homepageHeadline: string;
  homepageSubtitle: string;
};

export type McpToolAuthorization = "public-safe" | "authenticated-user" | "owner-admin";

export type McpToolRegistryEntry = {
  serverId: string;
  serverFile: string;
  npmScript: string;
  toolNames: string[];
  authorization: McpToolAuthorization;
  description: string;
};

export type McpToolRegistryPayload = {
  count: number;
  servers: McpToolRegistryEntry[];
};

export type { HomepageContent };

export type FollowUpState = "submitted" | "validated" | "owner_notified" | "awaiting_response" | "closed";
export type BookingIntakeStatus = "submitted" | "invalid" | "pending_review" | "confirmed" | "closed";
export type LeadStatus = "draft" | "qualified" | "closed";

export type AdminDashboardData = {
  summary: {
    newLeads: number;
    openIntakes: number;
    followUpAwaitingResponse: number;
    registeredUsers: number;
    recentPublishJobs: number;
  };
  leadQueue: Array<{
    leadId: string;
    businessContextSummary: string;
    problemStatement: string;
    desiredOutcome: string;
    recommendedServiceCategory: string;
    urgency: string;
    status: LeadStatus;
    conversationLabel: string | null;
    updatedAt: string;
  }>;
  bookingQueue: Array<{
    intakeId: string;
    contactSummary: string;
    contactEmail: string;
    requestedService: string;
    preferredNextStep: string;
    availabilityNotes: string | null;
    linkedLeadId: string | null;
    conversationLabel: string | null;
    status: BookingIntakeStatus;
    updatedAt: string;
  }>;
  followUpQueue: Array<{
    followUpId: string;
    leadId: string | null;
    intakeId: string | null;
    state: FollowUpState;
    ownerActionRequired: boolean;
    updatedAt: string;
  }>;
  accountQueue: Array<{
    userId: string;
    email: string;
    role: "user" | "owner_admin";
    createdAt: string;
    updatedAt: string;
    conversationCount: number;
    leadCount: number;
    bookingIntakeCount: number;
    followUpCount: number;
  }>;
  followUpSummary: Record<string, number>;
  publishingActivity: Array<{
    publishJobId: string;
    contentType: "about" | "contact_pathway" | "service" | "theme_setting" | "homepage_section";
    actionSummary: string;
    status: "published" | "failed";
    transcript: string;
    createdAt: string;
    publishedAt: string | null;
    errorMessage: string | null;
  }>;
  siteThemeSettings: SiteThemeSettings;
  siteThemeHistoryDepth: number;
  homepageContent: HomepageContent;
  conversationMetrics: {
    window: string;
    totalConversations: number;
    activeConversations: number;
  };
  generatedAt: string;
};

export type RetentionCleanupResult = {
  deletedConversations: number;
  deletedLeads: number;
  deletedBookingIntakes: number;
  deletedFollowUps: number;
  policy: {
    conversationMaxAgeDays: number;
    closedLeadMaxAgeDays: number;
    closedBookingMaxAgeDays: number;
    closedFollowUpMaxAgeDays: number;
  };
  runAt: string;
};

export type UserFollowUp = {
  followUpId: string;
  leadId: string | null;
  intakeId: string | null;
  state: FollowUpState;
  ownerActionRequired: boolean;
  updatedAt: string;
  sourceType: "lead" | "booking";
  label: string;
};

export type LeadServiceCategory = "training" | "strategy" | "development";
export type LeadUrgency = "asap" | "this_month" | "this_quarter" | "exploring";

export type LeadFormState = {
  organizationContext: string;
  problemStatement: string;
  desiredOutcome: string;
  serviceCategory: LeadServiceCategory;
  urgency: LeadUrgency;
};

export type LeadResult = {
  leadId: string;
  serviceCategory: LeadServiceCategory;
};

export type BookingResult = {
  intakeId: string;
  requestedService: BookingRequestedService;
};

export type BookingRequestedService = "training" | "strategy" | "development";
export type BookingPreferredNextStep =
  | "consultation_call"
  | "project_discussion"
  | "training_follow_up"
  | "email_follow_up";

export type BookingFormState = {
  contactName: string;
  contactEmail: string;
  requestedService: BookingRequestedService;
  preferredNextStep: BookingPreferredNextStep;
  availabilityNotes: string;
};

export type ConversationPayload = {
  conversationId: string;
  title: string;
  status: "active" | "archived";
  messages: ChatMessage[];
};

export const starterPrompts = [
  "What time is it in America/New_York?",
  "What services do you offer?",
  "We need team training on product thinking. Can you help?",
  "Which service fits a company that needs strategic advice?",
  "Show me an example MCP tool request.",
];

export const initialMessages: ChatMessage[] = [
  {
    id: "welcome",
    role: "assistant",
    content:
      "Ask about services, timing, pricing, or your project. I can help qualify a lead, recommend the right support, or turn the conversation into a concrete next step.",
  },
];

export function formatConversationTimestamp(value: string): string {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(value));
}

export function getNextFollowUpState(state: FollowUpState): FollowUpState | null {
  if (state === "submitted") {
    return "validated";
  }

  if (state === "validated") {
    return "owner_notified";
  }

  if (state === "owner_notified") {
    return "awaiting_response";
  }

  if (state === "awaiting_response") {
    return "closed";
  }

  return null;
}

export function formatFollowUpState(state: FollowUpState): string {
  return state.replace(/_/g, " ");
}

export function getNextLeadStatus(status: LeadStatus): LeadStatus | null {
  if (status === "draft") {
    return "qualified";
  }

  if (status === "qualified") {
    return "closed";
  }

  return null;
}

export function formatLeadStatus(status: LeadStatus): string {
  return status.replace(/_/g, " ");
}

export function getNextBookingIntakeStatus(state: BookingIntakeStatus): BookingIntakeStatus | null {
  if (state === "submitted") {
    return "pending_review";
  }

  if (state === "invalid") {
    return "pending_review";
  }

  if (state === "pending_review") {
    return "confirmed";
  }

  if (state === "confirmed") {
    return "closed";
  }

  return null;
}

export function formatBookingIntakeStatus(status: BookingIntakeStatus): string {
  return status.replace(/_/g, " ");
}