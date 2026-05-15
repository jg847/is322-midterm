import type { AuthRepository } from "@/core/auth/application/ports/auth-repository";
import type { BookingIntakeRepository } from "@/core/booking/application/ports/booking-intake-repository";
import type { ConversationRepository } from "@/core/conversations/application/ports/conversation-repository";
import type { FollowUpRepository } from "@/core/follow-up/application/ports/follow-up-repository";
import type { LeadRepository } from "@/core/leads/application/ports/lead-repository";
import type { LeadStatus } from "@/core/leads/domain/lead";
import { getFollowUpSummary } from "@/core/follow-up/application/use-cases/get-follow-up-summary";
import { normalizeHomepageContent } from "@/core/publishing/domain/homepage-content";
import { listPublishJobs } from "@/core/publishing/infrastructure/file-publish-job-store";
import { readSiteContentSnapshot } from "@/core/publishing/infrastructure/file-site-content-store";
import { getSiteThemeSettingsState } from "@/core/site-settings/infrastructure/file-site-settings-store";

export type AdminDashboardSummary = {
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
    recommendedServiceCategory: string;
    urgency: string;
    status: LeadStatus;
    updatedAt: string;
  }>;
  bookingQueue: Array<{
    intakeId: string;
    contactSummary: string;
    requestedService: string;
    preferredNextStep: string;
    status: string;
    updatedAt: string;
  }>;
  followUpQueue: Array<{
    followUpId: string;
    leadId: string | null;
    intakeId: string | null;
    state: string;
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
  siteThemeSettings: {
    chatbotName: string;
    siteBackgroundColor: string;
    chatBackgroundColor: string;
    chatTextColor: string;
  };
  siteThemeHistoryDepth: number;
  homepageContent: ReturnType<typeof normalizeHomepageContent>;
  conversationMetrics: {
    window: string;
    totalConversations: number;
    activeConversations: number;
  };
  generatedAt: string;
};

export async function getAdminDashboardSummary(
  authRepository: AuthRepository,
  leadRepository: LeadRepository,
  bookingIntakeRepository: BookingIntakeRepository,
  conversationRepository: ConversationRepository,
  followUpRepository: FollowUpRepository,
): Promise<AdminDashboardSummary> {
  const siteContentSnapshot = readSiteContentSnapshot();
  const [users, leads, intakes, conversations, followUps, followUpSummary, publishJobs, siteThemeState] = await Promise.all([
    authRepository.listUsers(),
    leadRepository.listAll(),
    bookingIntakeRepository.listAll(),
    conversationRepository.listAll(),
    followUpRepository.listAll(),
    getFollowUpSummary(followUpRepository),
    listPublishJobs(),
    getSiteThemeSettingsState(),
  ]);
  const conversationsById = new Map(
    conversations.map((conversation) => [conversation.conversationId, conversation.title]),
  );

  return {
    summary: {
      newLeads: leads.filter((lead) => lead.status !== "closed").length,
      openIntakes: intakes.filter((intake) => intake.status === "submitted" || intake.status === "pending_review").length,
      followUpAwaitingResponse: followUpSummary.awaiting_response,
      registeredUsers: users.length,
      recentPublishJobs: publishJobs.filter((job) => job.status === "published").length,
    },
    leadQueue: leads.map((lead) => ({
      leadId: lead.leadId,
      businessContextSummary: lead.organizationContext,
      problemStatement: lead.problemStatement,
      desiredOutcome: lead.desiredOutcome,
      recommendedServiceCategory: lead.serviceCategory,
      urgency: lead.urgency,
      status: lead.status,
      conversationLabel: lead.conversationId ? conversationsById.get(lead.conversationId) ?? lead.conversationId : null,
      updatedAt: lead.updatedAt,
    })),
    bookingQueue: intakes.map((intake) => ({
      intakeId: intake.intakeId,
      contactSummary: intake.contactName ? `${intake.contactName} <${intake.contactEmail}>` : intake.contactEmail,
      contactEmail: intake.contactEmail,
      requestedService: intake.requestedService,
      preferredNextStep: intake.preferredNextStep,
      availabilityNotes: intake.availabilityNotes,
      linkedLeadId: intake.leadId,
      conversationLabel: intake.conversationId ? conversationsById.get(intake.conversationId) ?? intake.conversationId : null,
      status: intake.status,
      updatedAt: intake.updatedAt,
    })),
    followUpQueue: followUps.map((followUp) => ({
      followUpId: followUp.followUpId,
      leadId: followUp.leadId,
      intakeId: followUp.intakeId,
      state: followUp.state,
      ownerActionRequired: followUp.ownerActionRequired,
      updatedAt: followUp.updatedAt,
    })),
    accountQueue: users
      .map((user) => {
        const userLeads = leads.filter((lead) => lead.userId === user.userId);
        const userLeadIds = new Set(userLeads.map((lead) => lead.leadId));
        const userIntakes = intakes.filter((intake) => intake.userId === user.userId);
        const userIntakeIds = new Set(userIntakes.map((intake) => intake.intakeId));
        const userFollowUps = followUps.filter(
          (followUp) =>
            (followUp.leadId !== null && userLeadIds.has(followUp.leadId)) ||
            (followUp.intakeId !== null && userIntakeIds.has(followUp.intakeId)),
        );

        return {
          userId: user.userId,
          email: user.email,
          role: user.role,
          createdAt: user.createdAt,
          updatedAt: user.updatedAt,
          conversationCount: conversations.filter((conversation) => conversation.userId === user.userId).length,
          leadCount: userLeads.length,
          bookingIntakeCount: userIntakes.length,
          followUpCount: userFollowUps.length,
        };
      })
      .sort((left, right) => {
        if (left.role !== right.role) {
          return left.role === "owner_admin" ? -1 : 1;
        }

        return right.updatedAt.localeCompare(left.updatedAt);
      }),
    followUpSummary,
    publishingActivity: publishJobs.slice(0, 6).map((job) => ({
      publishJobId: job.publishJobId,
      contentType: job.contentType,
      actionSummary: job.actionSummary,
      status: job.status,
      transcript: job.transcript,
      createdAt: job.createdAt,
      publishedAt: job.publishedAt,
      errorMessage: job.errorMessage,
    })),
    siteThemeSettings: siteThemeState.current,
    siteThemeHistoryDepth: siteThemeState.historyDepth,
    homepageContent: normalizeHomepageContent(siteContentSnapshot?.homepageContent),
    conversationMetrics: {
      window: "all_time",
      totalConversations: conversations.length,
      activeConversations: conversations.filter((conversation) => conversation.status === "active").length,
    },
    generatedAt: new Date().toISOString(),
  };
}