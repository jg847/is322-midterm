import {
  getServiceByCategory,
  getAboutSummary,
  getContactPaths,
  listPublishedServices,
  type ServiceCategory,
} from "@/core/services/domain/service-catalog";
import { getPrimaryCaseStudyForService } from "@/core/case-studies/domain/case-study";

function detectRequestedService(message: string): ServiceCategory | null {
  if (/training|workshop|coach|coaching/i.test(message)) {
    return "training";
  }

  if (/strategy|strategic|roadmap|prioriti|direction|advisory/i.test(message)) {
    return "strategy";
  }

  if (/development|implement|web platform|engineering|technical|frontend|build/i.test(message)) {
    return "development";
  }

  return null;
}

export function composeAboutServicesResponse(message: string): string {
  if (/contact|reach you|email|get in touch|talk to you/i.test(message)) {
    const contactPaths = getContactPaths();

    return [
      "Contact paths:",
      ...contactPaths.map((path) => `- ${path.label}: ${path.value}`),
      "",
      "Next step: share your team context and desired outcome, then submit a next-step request so I can capture a structured follow-up.",
    ].join("\n");
  }

  if (/who are you|what do you do|what can you help with/i.test(message)) {
    const services = listPublishedServices();
    const aboutSummary = getAboutSummary();

    return [
      aboutSummary,
      "",
      "Core services:",
      ...services.map((service) => {
        const proof = getPrimaryCaseStudyForService(service.slug);
        return `- ${service.title}: ${service.summary}${proof ? ` Proof: ${proof.title}` : ""}`;
      }),
      "",
      "Next step: ask which service best fits your situation, or share your business need and I can recommend the strongest match.",
    ].join("\n");
  }

  const requestedService = detectRequestedService(message);

  if (requestedService) {
    const service = getServiceByCategory(requestedService);

    if (!service) {
      return "I have a services route for training, strategy, and development support, but the requested service details are not currently available.";
    }

    const proof = getPrimaryCaseStudyForService(requestedService);

    return [
      `${service.title}`,
      `${service.summary}`,
      `Best for: ${service.businessProblem}`,
      `Format: ${service.deliveryFormat}`,
      `Ideal client: ${service.idealClient}`,
      `Proof point: ${service.proofPoints[0]}`,
      proof ? `Approved case study: ${proof.title} (${proof.clientType}) -> ${proof.evidence[0]}` : null,
      "",
      "Next step: if that sounds close, share your business context and desired outcome and I can help qualify the fit or prepare a follow-up request.",
    ].filter(Boolean).join("\n");
  }

  const services = listPublishedServices();
  const aboutSummary = getAboutSummary();

  return [
    aboutSummary,
    "",
    "Available services:",
    ...services.map((service) => {
      const proof = getPrimaryCaseStudyForService(service.slug);
      return `- ${service.title}: ${service.summary}${proof ? ` Proof: ${proof.title}` : ""}`;
    }),
    "",
    "Next step: ask about a specific service, or describe your business need and I can recommend the best fit.",
  ].join("\n");
}