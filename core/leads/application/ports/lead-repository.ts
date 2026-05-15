import type { LeadQualificationRecord } from "@/core/leads/domain/lead";

export interface LeadRepository {
  save(record: LeadQualificationRecord): Promise<void>;
  getById(leadId: string): Promise<LeadQualificationRecord | null>;
  listAll(): Promise<LeadQualificationRecord[]>;
  listByUserId(userId: string): Promise<LeadQualificationRecord[]>;
  delete(leadId: string): Promise<void>;
}