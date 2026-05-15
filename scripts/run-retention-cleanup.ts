import { getBookingIntakeRepository } from "@/core/booking/infrastructure/file-booking-intake-repository";
import { getConversationRepository } from "@/core/conversations/infrastructure/file-conversation-repository";
import { getFollowUpRepository } from "@/core/follow-up/infrastructure/file-follow-up-repository";
import { getLeadRepository } from "@/core/leads/infrastructure/file-lead-repository";
import { runRetentionCleanup } from "@/core/trust/application/use-cases/run-retention-cleanup";
import { resolveRetentionPolicy } from "@/core/trust/domain/retention-policy";

async function main() {
  const policy = resolveRetentionPolicy();
  const result = await runRetentionCleanup(policy, {
    conversationRepository: getConversationRepository(),
    leadRepository: getLeadRepository(),
    bookingIntakeRepository: getBookingIntakeRepository(),
    followUpRepository: getFollowUpRepository(),
  });

  console.log(JSON.stringify(result, null, 2));
}

main().catch((error) => {
  console.error("Failed to run retention cleanup.", error);
  process.exit(1);
});