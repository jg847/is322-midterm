import { getPrimaryCaseStudyForService } from "@/core/case-studies/domain/case-study";
import { listPublishedServices, type ServiceDefinition } from "@/core/services/domain/service-catalog";

type ServiceMatch = {
  service: ServiceDefinition;
  score: number;
  reasons: string[];
};

function scoreService(query: string, service: ServiceDefinition): ServiceMatch {
  const normalized = query.toLowerCase();
  let score = 0;
  const reasons: string[] = [];

  const keywordHits = service.keywords.filter((keyword) => normalized.includes(keyword.toLowerCase()));
  if (keywordHits.length > 0) {
    score += keywordHits.length * 5;
    reasons.push(`Strong overlap with ${keywordHits.slice(0, 3).join(", ")}.`);
  }

  const expertiseHits = service.expertiseAreas.filter((area) => normalized.includes(area.toLowerCase()));
  if (expertiseHits.length > 0) {
    score += expertiseHits.length * 3;
    reasons.push(`Relevant to ${expertiseHits.slice(0, 2).join(" and ")}.`);
  }

  if (/team|teams|workshop|coaching/.test(normalized) && service.slug === "training") {
    score += 3;
    reasons.push("The request sounds team-oriented, which strengthens the training fit.");
  }

  if (/strategy|prioriti|roadmap|direction|decision/.test(normalized) && service.slug === "strategy") {
    score += 3;
    reasons.push("The request emphasizes direction and prioritization, which favors advisory work.");
  }

  if (/implementation|build|platform|web|engineering|technical/.test(normalized) && service.slug === "development") {
    score += 3;
    reasons.push("The request includes implementation language, which favors development support.");
  }

  return { service, score, reasons };
}

function looksUnderspecified(query: string): boolean {
  const normalized = query.toLowerCase();
  return normalized.trim().split(/\s+/).length < 6 || /^(what do you recommend|best fit)\??$/i.test(normalized.trim());
}

export function composeBusinessFitResponse(query: string): string {
  const matches = listPublishedServices()
    .map((service) => scoreService(query, service))
    .sort((left, right) => right.score - left.score);

  const topMatches = matches.filter((match) => match.score > 0).slice(0, 2);

  if (topMatches.length === 0 || looksUnderspecified(query)) {
    return [
      "I can help narrow the fit, but I need a little more context before I rank a service confidently.",
      "",
      "Helpful clarifying points:",
      "1. Is the main need team training, strategic direction, or implementation support?",
      "2. What business problem are you trying to solve?",
      "3. What outcome do you want, and how urgent is it?",
      "",
      "Next step: reply with your team context, problem, desired outcome, and timing, and I can point you to the strongest fit.",
    ].join("\n");
  }

  const missingEvidence = topMatches[0].score < 8
    ? "Missing information: the request is still broad, so the recommendation is directional rather than final."
    : null;

  return [
    "Best fits:",
    ...topMatches.map((match, index) => {
      const rationale = match.reasons[0] ?? match.service.proofPoints[0];
      const supportingCaseStudy = getPrimaryCaseStudyForService(match.service.slug);

      return [
        `${index + 1}. ${match.service.title}`,
        `   Why: ${rationale}`,
        `   Outcome focus: ${match.service.outcomes[0]}`,
        supportingCaseStudy
          ? `   Proof: ${supportingCaseStudy.title} (${supportingCaseStudy.clientType}) -> ${supportingCaseStudy.evidence[0]}`
          : null,
      ].filter(Boolean).join("\n");
    }),
    missingEvidence ?? "Confidence note: the ranking is based on your described need and the currently authored service definitions.",
    "",
    "Next step: if you want, share your team context, primary problem, desired outcome, and urgency and I can help qualify the lead or guide you to a next-step request.",
  ].filter(Boolean).join("\n");
}