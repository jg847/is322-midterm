import type { FollowUpRepository } from "@/core/follow-up/application/ports/follow-up-repository";
import type { FollowUpState } from "@/core/follow-up/domain/follow-up";

export async function getFollowUpSummary(followUpRepository: FollowUpRepository): Promise<Record<FollowUpState, number>> {
  const records = await followUpRepository.listAll();

  return records.reduce<Record<FollowUpState, number>>(
    (summary, record) => {
      summary[record.state] += 1;
      return summary;
    },
    {
      submitted: 0,
      validated: 0,
      owner_notified: 0,
      awaiting_response: 0,
      closed: 0,
    },
  );
}