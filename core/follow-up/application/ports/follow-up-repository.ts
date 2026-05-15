import type { FollowUpRecord } from "@/core/follow-up/domain/follow-up";

export interface FollowUpRepository {
  save(record: FollowUpRecord): Promise<void>;
  getById(followUpId: string): Promise<FollowUpRecord | null>;
  getByLeadId(leadId: string): Promise<FollowUpRecord | null>;
  getByIntakeId(intakeId: string): Promise<FollowUpRecord | null>;
  listAll(): Promise<FollowUpRecord[]>;
  delete(followUpId: string): Promise<void>;
}