import {
  getCaseStudiesByService,
  getCaseStudiesByTopic,
  getCaseStudyBySlugOrTitle,
  listApprovedCaseStudies,
  type CaseStudyRecord,
} from "@/core/case-studies/domain/case-study";
import type { ServiceCategory } from "@/core/services/domain/service-catalog";

function detectRequestedService(message: string): ServiceCategory | null {
  if (/training|workshop|coaching|enablement|product thinking/i.test(message)) {
    return "training";
  }

  if (/strategy|roadmap|prioritization|planning|decision/i.test(message)) {
    return "strategy";
  }

  if (/development|implementation|web|platform|delivery|build/i.test(message)) {
    return "development";
  }

  return null;
}

function detectRequestedStudy(message: string): CaseStudyRecord | null {
  return listApprovedCaseStudies().find((record) => {
    return message.toLowerCase().includes(record.slug) || message.toLowerCase().includes(record.title.toLowerCase());
  }) ?? null;
}

function buildStudySummary(record: CaseStudyRecord): string {
  return [
    `${record.title} (${record.clientType})`,
    `Problem: ${record.problem}`,
    `Approach: ${record.approach}`,
    `Outcome: ${record.outcome}`,
    `Evidence: ${record.evidence[0]}`,
  ].join("\n");
}

function buildCredibilityAnswer(records: CaseStudyRecord[]): string {
  return [
    "Here are the strongest approved proof points I can share:",
    ...records.slice(0, 3).map((record) => `- ${record.title}: ${record.outcome} Evidence: ${record.evidence[0]}`),
    "These are anonymized, authored case-study summaries only. I do not invent metrics or endorsements beyond the approved proof set.",
  ].join("\n");
}

export function looksLikeCaseStudyQuery(message: string): boolean {
  return /(case stud|proof|evidence|credibility|trust you|why should .*trust|examples of your work|portfolio|outcomes|results|testimonial)/i.test(message);
}

export function composeCaseStudyResponse(message: string): string | null {
  if (!looksLikeCaseStudyQuery(message)) {
    return null;
  }

  const explicitStudy = detectRequestedStudy(message) ?? getCaseStudyBySlugOrTitle(message);
  if (explicitStudy) {
    return buildStudySummary(explicitStudy);
  }

  const requestedService = detectRequestedService(message);
  if (requestedService) {
    const records = getCaseStudiesByService(requestedService);
    if (records.length > 0) {
      return [
        `Relevant proof for ${requestedService} work:`,
        ...records.map((record) => buildStudySummary(record)),
      ].join("\n\n");
    }
  }

  const topicMatches = getCaseStudiesByTopic(message);
  if (topicMatches.length > 0) {
    return [
      "Relevant approved case studies:",
      ...topicMatches.map((record) => buildStudySummary(record)),
    ].join("\n\n");
  }

  return buildCredibilityAnswer(listApprovedCaseStudies());
}