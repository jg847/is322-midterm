import type { AuthRepository } from "@/core/auth/application/ports/auth-repository";
import type { BookingIntakeRepository } from "@/core/booking/application/ports/booking-intake-repository";
import type { ConversationRepository } from "@/core/conversations/application/ports/conversation-repository";
import type { FollowUpRepository } from "@/core/follow-up/application/ports/follow-up-repository";
import type { LeadRepository } from "@/core/leads/application/ports/lead-repository";

export type DeleteAccountResult = {
  deletedConversations: number;
  deletedLeads: number;
  deletedBookingIntakes: number;
  deletedFollowUps: number;
  deletedUserId: string;
};

export async function deleteAccountData(
  userId: string,
  dependencies: {
    authRepository: AuthRepository;
    conversationRepository: ConversationRepository;
    leadRepository: LeadRepository;
    bookingIntakeRepository: BookingIntakeRepository;
    followUpRepository: FollowUpRepository;
  },
): Promise<DeleteAccountResult | null> {
  const user = await dependencies.authRepository.getUserById(userId);

  if (!user) {
    return null;
  }

  if (user.role === "owner_admin") {
    throw new Error("Owner/admin accounts cannot be deleted from the self-service workspace.");
  }

  const [conversations, leads, allBookingIntakes, allFollowUps] = await Promise.all([
    dependencies.conversationRepository.listByUserId(userId),
    dependencies.leadRepository.listByUserId(userId),
    dependencies.bookingIntakeRepository.listAll(),
    dependencies.followUpRepository.listAll(),
  ]);

  const leadIds = new Set(leads.map((lead) => lead.leadId));
  const bookingIntakes = allBookingIntakes.filter((intake) => intake.userId === userId);
  const intakeIds = new Set(bookingIntakes.map((intake) => intake.intakeId));
  const followUpIds = new Set(
    allFollowUps
      .filter(
        (followUp) =>
          (followUp.leadId !== null && leadIds.has(followUp.leadId)) ||
          (followUp.intakeId !== null && intakeIds.has(followUp.intakeId)),
      )
      .map((followUp) => followUp.followUpId),
  );

  await Promise.all([
    ...conversations.map((conversation) => dependencies.conversationRepository.delete(conversation.conversationId)),
    ...leads.map((lead) => dependencies.leadRepository.delete(lead.leadId)),
    ...bookingIntakes.map((intake) => dependencies.bookingIntakeRepository.delete(intake.intakeId)),
    ...Array.from(followUpIds).map((followUpId) => dependencies.followUpRepository.delete(followUpId)),
  ]);

  await dependencies.authRepository.deleteSessionsByUserId(userId);
  await dependencies.authRepository.deleteUser(userId);

  return {
    deletedConversations: conversations.length,
    deletedLeads: leads.length,
    deletedBookingIntakes: bookingIntakes.length,
    deletedFollowUps: followUpIds.size,
    deletedUserId: userId,
  };
}