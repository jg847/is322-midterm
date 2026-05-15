import {
  type CaseStudyRecord,
  getCaseStudiesByService,
  getCaseStudiesByTopic,
  getCaseStudyBySlugOrTitle,
  listApprovedCaseStudies,
} from "@/core/case-studies/domain/case-study";
import type { ServiceCategory } from "@/core/services/domain/service-catalog";

export type ListCaseStudiesToolArgs = {
  service?: ServiceCategory;
  topic?: string;
};

export type GetCaseStudyProofToolArgs = {
  slug?: string;
  title?: string;
  service?: ServiceCategory;
  topic?: string;
};

function isCaseStudyRecord(value: CaseStudyRecord | null): value is CaseStudyRecord {
  return value !== null;
}

function toSummary(record: ReturnType<typeof listApprovedCaseStudies>[number]) {
  return {
    slug: record.slug,
    title: record.title,
    clientType: record.clientType,
    outcome: record.outcome,
    relatedServices: record.relatedServices,
  };
}

function toProof(record: ReturnType<typeof listApprovedCaseStudies>[number]) {
  return {
    slug: record.slug,
    title: record.title,
    clientType: record.clientType,
    problem: record.problem,
    approach: record.approach,
    outcome: record.outcome,
    relatedServices: record.relatedServices,
    evidence: record.evidence,
  };
}

export function executeListCaseStudiesTool(input: ListCaseStudiesToolArgs = {}) {
  const records = input.service
    ? getCaseStudiesByService(input.service)
    : input.topic
      ? getCaseStudiesByTopic(input.topic)
      : listApprovedCaseStudies();

  return {
    count: records.length,
    caseStudies: records.map(toSummary),
  };
}

export function executeGetCaseStudyProofTool(input: GetCaseStudyProofToolArgs = {}) {
  const records = input.slug
    ? [getCaseStudyBySlugOrTitle(input.slug)].filter(isCaseStudyRecord)
    : input.title
      ? [getCaseStudyBySlugOrTitle(input.title)].filter(isCaseStudyRecord)
      : input.service
        ? getCaseStudiesByService(input.service)
        : input.topic
          ? getCaseStudiesByTopic(input.topic)
          : [];

  return {
    count: records.length,
    caseStudies: records.map(toProof),
  };
}