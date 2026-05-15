import type { ServiceCategory } from "@/core/services/domain/service-catalog";
import { readSiteContentSnapshot } from "@/core/publishing/infrastructure/file-site-content-store";

export type CaseStudyRecord = {
  slug: string;
  title: string;
  clientType: string;
  problem: string;
  approach: string;
  outcome: string;
  relatedServices: ServiceCategory[];
  evidence: string[];
  status: "approved";
  keywords: string[];
};

const defaultApprovedCaseStudies: CaseStudyRecord[] = [
  {
    slug: "product-team-alignment-reset",
    title: "Product Team Alignment Reset",
    clientType: "Anonymized mid-market B2B SaaS product organization",
    problem: "The team had inconsistent discovery habits, weak prioritization language, and misaligned product decisions across functions.",
    approach: "Delivered focused product-thinking training, working sessions around prioritization, and follow-up coaching to reinforce shared operating habits.",
    outcome: "The team established a common product vocabulary, improved prioritization conversations, and left with a repeatable decision framework instead of one-off workshop notes.",
    relatedServices: ["training"],
    evidence: [
      "The engagement centered on team capability-building rather than one executive advisory memo.",
      "Follow-up coaching reinforced the workshop material with practical decision examples from the team's own backlog.",
    ],
    status: "approved",
    keywords: ["training", "team enablement", "product thinking", "discovery", "prioritization", "coaching"],
  },
  {
    slug: "roadmap-prioritization-reboot",
    title: "Roadmap Prioritization Reboot",
    clientType: "Anonymized growth-stage product leadership team",
    problem: "Leadership needed sharper roadmap tradeoffs and a clearer way to evaluate competing priorities without defaulting to stakeholder noise.",
    approach: "Ran strategy advisory sessions to frame tradeoffs, clarify decision criteria, and reshape roadmap conversations around outcomes and sequencing.",
    outcome: "The team moved from reactive roadmap churn toward clearer prioritization decisions and a stronger strategy-to-execution bridge.",
    relatedServices: ["strategy"],
    evidence: [
      "The work focused on decision quality, prioritization structure, and roadmap clarity rather than implementation alone.",
      "Outputs were tied to concrete leadership decisions, not generic strategy language.",
    ],
    status: "approved",
    keywords: ["strategy", "roadmap", "prioritization", "leadership", "decision support", "planning"],
  },
  {
    slug: "web-platform-delivery-recovery",
    title: "Web Platform Delivery Recovery",
    clientType: "Anonymized organization with active web delivery pressure",
    problem: "The organization knew what needed to be built but needed hands-on delivery support to keep implementation moving without losing product intent.",
    approach: "Provided implementation support on the web platform, delivery collaboration, and tighter alignment between product goals and technical execution.",
    outcome: "Delivery regained momentum with clearer execution boundaries, stronger product-to-build alignment, and practical follow-through on web work.",
    relatedServices: ["development"],
    evidence: [
      "The engagement combined delivery support with practical implementation decisions rather than stopping at recommendation decks.",
      "Product intent stayed visible during execution instead of being lost in purely technical handoffs.",
    ],
    status: "approved",
    keywords: ["development", "implementation", "web", "delivery", "platform", "technical execution"],
  },
];

export function listApprovedCaseStudies(): CaseStudyRecord[] {
  const overrideCaseStudies = readSiteContentSnapshot()?.caseStudies;
  return Array.isArray(overrideCaseStudies) && overrideCaseStudies.length > 0
    ? (overrideCaseStudies as CaseStudyRecord[])
    : defaultApprovedCaseStudies;
}

export function getCaseStudyBySlugOrTitle(value: string): CaseStudyRecord | null {
  const normalized = value.trim().toLowerCase();
  return listApprovedCaseStudies().find((record) => {
    return record.slug === normalized || record.title.toLowerCase() === normalized;
  }) ?? null;
}

export function getCaseStudiesByService(service: ServiceCategory): CaseStudyRecord[] {
  return listApprovedCaseStudies().filter((record) => record.relatedServices.includes(service));
}

export function getCaseStudiesByTopic(topic: string): CaseStudyRecord[] {
  const normalized = topic.trim().toLowerCase();
  return listApprovedCaseStudies().filter((record) => {
    return record.keywords.some((keyword) => keyword.includes(normalized) || normalized.includes(keyword));
  });
}

export function getPrimaryCaseStudyForService(service: ServiceCategory): CaseStudyRecord | null {
  return getCaseStudiesByService(service)[0] ?? null;
}