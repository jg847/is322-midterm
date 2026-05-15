import {
  getPackagesByCategory,
  listPublishedPackages,
  type PricingPackageDefinition,
  type PricingModel,
  type ServiceCategory,
} from "@/core/services/domain/service-catalog";
import { getPrimaryCaseStudyForService } from "@/core/case-studies/domain/case-study";

function detectServiceCategory(message: string): ServiceCategory | null {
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

function formatPricingModel(model: PricingModel): string {
  return model.replace(/_/g, " ");
}

function formatPrice(packageDefinition: PricingPackageDefinition): string {
  if (packageDefinition.pricingModel === "starting_at" && packageDefinition.startingAt) {
    return `Starting at ${packageDefinition.startingAt}`;
  }

  if (packageDefinition.priceRange) {
    return packageDefinition.priceRange;
  }

  return "Discovery required before exact pricing.";
}

function compareRequestedPackages(message: string): PricingPackageDefinition[] {
  const normalized = message.toLowerCase();
  return listPublishedPackages().filter(
    (pkg) => normalized.includes(pkg.serviceCategory) || normalized.includes(pkg.title.toLowerCase()),
  );
}

function recommendPackage(message: string): PricingPackageDefinition | null {
  const serviceCategory = detectServiceCategory(message);
  if (!serviceCategory) {
    return null;
  }

  return getPackagesByCategory(serviceCategory)[0] ?? null;
}

function composePackageDetails(packageDefinition: PricingPackageDefinition): string {
  const supportingCaseStudy = getPrimaryCaseStudyForService(packageDefinition.serviceCategory);

  return [
    packageDefinition.title,
    `Pricing model: ${formatPricingModel(packageDefinition.pricingModel)}`,
    `Price signal: ${formatPrice(packageDefinition)}`,
    `Includes: ${packageDefinition.includedServices.join(", ")}`,
    `Ideal client: ${packageDefinition.idealClient}`,
    supportingCaseStudy
      ? `Proof: ${supportingCaseStudy.title} (${supportingCaseStudy.clientType}) -> ${supportingCaseStudy.evidence[0]}`
      : null,
    ...packageDefinition.notes.map((note, index) => `Note ${index + 1}: ${note}`),
  ].filter(Boolean).join("\n");
}

export function composePricingPackagingResponse(message: string): string {
  if (/compare|difference|versus|vs\.?/i.test(message)) {
    const packages = compareRequestedPackages(message);

    if (packages.length >= 2) {
      return [
        "Package comparison:",
        ...packages.slice(0, 3).map(
          (pkg) => {
            const supportingCaseStudy = getPrimaryCaseStudyForService(pkg.serviceCategory);

            return `- ${pkg.title}: ${formatPrice(pkg)} | ${formatPricingModel(pkg.pricingModel)} | Best for ${pkg.idealClient}${supportingCaseStudy ? ` | Proof: ${supportingCaseStudy.title}` : ""}`;
          },
        ),
        "",
        "Comparison note: these are authored offer shapes, not a custom quote. If your scope is unusual, discovery is still required.",
      ].join("\n");
    }
  }

  if (/which package|which option|best package|pricing option|package fits/i.test(message)) {
    const recommendation = recommendPackage(message);

    if (recommendation) {
      return [
        `Recommended package: ${recommendation.title}`,
        `Why: ${recommendation.notes[0]}`,
        `Pricing model: ${formatPricingModel(recommendation.pricingModel)}`,
        `Price signal: ${formatPrice(recommendation)}`,
        `Includes: ${recommendation.includedServices.join(", ")}`,
        getPrimaryCaseStudyForService(recommendation.serviceCategory)
          ? `Proof: ${getPrimaryCaseStudyForService(recommendation.serviceCategory)!.title} (${getPrimaryCaseStudyForService(recommendation.serviceCategory)!.clientType}) -> ${getPrimaryCaseStudyForService(recommendation.serviceCategory)!.evidence[0]}`
          : null,
        "",
        "Quote note: this is package guidance, not a final quote. If the work depends on scope or technical unknowns, discovery is required before exact pricing.",
      ].filter(Boolean).join("\n");
    }
  }

  const requestedCategory = detectServiceCategory(message);
  if (requestedCategory) {
    const packages = getPackagesByCategory(requestedCategory);
    if (packages.length > 0) {
      return [
        `Pricing and package options for ${requestedCategory}:`,
        ...packages.map((pkg) => composePackageDetails(pkg)),
        "",
        "Quote note: authored packages explain the shape of the work. Exact quotes still depend on scope when the pricing model is estimated or discovery-required.",
      ].join("\n\n");
    }
  }

  const packages = listPublishedPackages();
  return [
    "Available packages:",
    ...packages.map((pkg) => `- ${pkg.title}: ${formatPrice(pkg)} (${formatPricingModel(pkg.pricingModel)})`),
    "",
    "Pricing note: the app will not invent exact quotes. Ask about a service area or compare packages and I will use the authored package data.",
  ].join("\n");
}