import type { AuthRepository } from "@/core/auth/application/ports/auth-repository";
import type { BookingIntakeRepository } from "@/core/booking/application/ports/booking-intake-repository";
import type { ConversationRepository } from "@/core/conversations/application/ports/conversation-repository";
import type { FollowUpRepository } from "@/core/follow-up/application/ports/follow-up-repository";
import type { LeadRepository } from "@/core/leads/application/ports/lead-repository";

export type AccountExportPayload = {
  exportedAt: string;
  user: {
    userId: string;
    email: string;
    username: string;
    role: "user" | "owner_admin";
    createdAt: string;
    updatedAt: string;
  };
  conversations: Awaited<ReturnType<ConversationRepository["listByUserId"]>>;
  leads: Awaited<ReturnType<LeadRepository["listByUserId"]>>;
  bookingIntakes: Awaited<ReturnType<BookingIntakeRepository["listAll"]>>;
  followUps: Awaited<ReturnType<FollowUpRepository["listAll"]>>;
  summary: {
    conversations: number;
    leads: number;
    bookingIntakes: number;
    followUps: number;
  };
};

export async function exportAccountData(
  userId: string,
  dependencies: {
    authRepository: AuthRepository;
    conversationRepository: ConversationRepository;
    leadRepository: LeadRepository;
    bookingIntakeRepository: BookingIntakeRepository;
    followUpRepository: FollowUpRepository;
  },
): Promise<AccountExportPayload | null> {
  const user = await dependencies.authRepository.getUserById(userId);

  if (!user) {
    return null;
  }

  const [conversations, leads, allBookingIntakes, allFollowUps] = await Promise.all([
    dependencies.conversationRepository.listByUserId(userId),
    dependencies.leadRepository.listByUserId(userId),
    dependencies.bookingIntakeRepository.listAll(),
    dependencies.followUpRepository.listAll(),
  ]);

  const userLeadIds = new Set(leads.map((lead) => lead.leadId));
  const bookingIntakes = allBookingIntakes.filter((intake) => intake.userId === userId);
  const userIntakeIds = new Set(bookingIntakes.map((intake) => intake.intakeId));
  const followUps = allFollowUps.filter(
    (followUp) =>
      (followUp.leadId !== null && userLeadIds.has(followUp.leadId)) ||
      (followUp.intakeId !== null && userIntakeIds.has(followUp.intakeId)),
  );

  return {
    exportedAt: new Date().toISOString(),
    user: {
      userId: user.userId,
      email: user.email,
      username: user.username ?? user.email,
      role: user.role,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    },
    conversations,
    leads,
    bookingIntakes,
    followUps,
    summary: {
      conversations: conversations.length,
      leads: leads.length,
      bookingIntakes: bookingIntakes.length,
      followUps: followUps.length,
    },
  };
}