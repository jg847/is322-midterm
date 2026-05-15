import { readSiteContentSnapshot } from "@/core/publishing/infrastructure/file-site-content-store";

export type ServiceCategory = "training" | "strategy" | "development";
export type PricingModel = "fixed" | "starting_at" | "estimated_range" | "hourly" | "retainer" | "discovery_required";

export type ServiceDefinition = {
  slug: ServiceCategory;
  title: string;
  summary: string;
  businessProblem: string;
  deliveryFormat: string;
  idealClient: string;
  outcomes: string[];
  links: string[];
  status: "published";
  expertiseAreas: string[];
  proofPoints: string[];
  keywords: string[];
};

export type PricingPackageDefinition = {
  slug: string;
  title: string;
  serviceCategory: ServiceCategory;
  pricingModel: PricingModel;
  priceRange?: string;
  startingAt?: string;
  includedServices: string[];
  idealClient: string;
  notes: string[];
  status: "published";
  keywords: string[];
};

export type ContactPath = {
  label: string;
  value: string;
};

const defaultAboutSummary =
  "I help businesses improve product thinking, strategic decision-making, and web delivery through training, strategic advisory, and development support.";

const defaultContactPaths: ContactPath[] = [
  { label: "Primary email", value: "Use the sign-in and booking flow to request follow-up, or contact the site owner at owner@example.com." },
  { label: "Consultation path", value: "Qualify your project first, then submit a next-step request for a consultation or project discussion." },
];

const defaultPublishedServices: ServiceDefinition[] = [
  {
    slug: "training",
    title: "Training for Product and Delivery Teams",
    summary: "Structured team training for product thinking, prioritization, discovery, and decision quality.",
    businessProblem: "Teams need shared language, sharper prioritization, and stronger product judgment.",
    deliveryFormat: "Workshops, coaching sessions, and team enablement programs.",
    idealClient: "Organizations that want better product habits across a team rather than one-off advice.",
    outcomes: [
      "Stronger prioritization and discovery habits",
      "More consistent product decision-making",
      "Clearer product-thinking vocabulary across the team",
    ],
    links: ["Training options for product teams"],
    status: "published",
    expertiseAreas: ["product thinking", "discovery", "prioritization", "team enablement", "coaching"],
    proofPoints: [
      "Good fit when the need is capability-building across a team rather than only executive advisory.",
      "Best when you want durable operating habits, not just a one-time recommendation.",
    ],
    keywords: ["training", "workshop", "coach", "coaching", "team", "enablement", "product thinking", "discovery", "prioritization"],
  },
  {
    slug: "strategy",
    title: "Strategic Advisory",
    summary: "Focused advisory support for product direction, prioritization, roadmaps, and decision support.",
    businessProblem: "Leadership needs clearer strategic choices, sharper prioritization, or better product direction.",
    deliveryFormat: "Advisory engagements, leadership working sessions, and strategy workshops.",
    idealClient: "Teams that need guidance on what to do next before investing in implementation.",
    outcomes: [
      "Clearer prioritization and roadmap tradeoffs",
      "Better product and delivery decision support",
      "A stronger strategy-to-execution bridge",
    ],
    links: ["Strategic advisory overview"],
    status: "published",
    expertiseAreas: ["product strategy", "roadmaps", "decision support", "prioritization", "planning"],
    proofPoints: [
      "Best fit when the main problem is deciding what to prioritize, sequence, or change.",
      "Useful when a company needs direction and operating clarity before implementation work.",
    ],
    keywords: ["strategy", "strategic", "advisory", "roadmap", "planning", "direction", "prioritization", "leadership", "decision"],
  },
  {
    slug: "development",
    title: "Development Support",
    summary: "Hands-on implementation help for web platforms, product delivery, and technical follow-through.",
    businessProblem: "The team knows what it needs to build but needs help delivering or improving a web platform.",
    deliveryFormat: "Implementation support, technical execution, and delivery collaboration.",
    idealClient: "Organizations that need practical build support after strategy, training, or internal planning.",
    outcomes: [
      "Faster delivery movement on web initiatives",
      "Closer alignment between product intent and implementation",
      "Technical support for product changes that need execution help",
    ],
    links: ["Development support overview"],
    status: "published",
    expertiseAreas: ["web platforms", "implementation", "delivery", "frontend", "technical execution"],
    proofPoints: [
      "Best fit when the request includes implementation, platform work, or technical follow-through.",
      "Relevant when the need is not just advice, but actual build support.",
    ],
    keywords: ["development", "implementation", "web", "platform", "frontend", "build", "engineering", "technical", "delivery"],
  },
];

const publishedPackages: PricingPackageDefinition[] = [
  {
    slug: "training-foundation-sprint",
    title: "Training Foundation Sprint",
    serviceCategory: "training",
    pricingModel: "starting_at",
    startingAt: "$3,500",
    includedServices: [
      "Discovery call and workshop scoping",
      "One focused team workshop",
      "Follow-up notes with recommended next actions",
    ],
    idealClient: "Teams that need a practical training starting point without committing to a long advisory engagement.",
    notes: [
      "Good entry package for teams that want to improve product thinking or prioritization habits.",
      "Final scope can increase if multiple workshops or deeper coaching are needed.",
    ],
    status: "published",
    keywords: ["training", "workshop", "package", "starting price", "starting at", "team training"],
  },
  {
    slug: "strategy-advisory-retainer",
    title: "Strategy Advisory Retainer",
    serviceCategory: "strategy",
    pricingModel: "retainer",
    priceRange: "$2,000-$6,000 per month",
    includedServices: [
      "Recurring strategy and prioritization sessions",
      "Roadmap and decision support",
      "Async review of product direction artifacts",
    ],
    idealClient: "Leaders who need consistent strategic guidance over time instead of a one-off session.",
    notes: [
      "Retainer level depends on cadence, stakeholder load, and decision support depth.",
      "Best when the main problem is ongoing prioritization and direction rather than one isolated workshop.",
    ],
    status: "published",
    keywords: ["strategy", "retainer", "monthly", "advisory", "roadmap", "pricing"],
  },
  {
    slug: "development-delivery-engagement",
    title: "Development Delivery Engagement",
    serviceCategory: "development",
    pricingModel: "discovery_required",
    priceRange: "$5,000-$20,000+",
    includedServices: [
      "Technical discovery and solution framing",
      "Implementation planning",
      "Hands-on web delivery support",
    ],
    idealClient: "Teams that already know there is platform or implementation work to do but need delivery help to execute safely.",
    notes: [
      "The quoted range depends on scope, technical risk, and whether the work is advisory, implementation, or both.",
      "A short discovery step is required before committing to an exact quote.",
    ],
    status: "published",
    keywords: ["development", "implementation", "build", "estimate", "quote", "project"],
  },
];

export function listPublishedServices(): ServiceDefinition[] {
  const overrideServices = readSiteContentSnapshot()?.services;
  return Array.isArray(overrideServices) && overrideServices.length > 0
    ? (overrideServices as ServiceDefinition[])
    : defaultPublishedServices;
}

export function getServiceByCategory(category: ServiceCategory): ServiceDefinition | null {
  return listPublishedServices().find((service) => service.slug === category) ?? null;
}

export function listPublishedPackages(): PricingPackageDefinition[] {
  return publishedPackages;
}

export function getPackageBySlug(slug: string): PricingPackageDefinition | null {
  return publishedPackages.find((pkg) => pkg.slug === slug) ?? null;
}

export function getPackagesByCategory(category: ServiceCategory): PricingPackageDefinition[] {
  return publishedPackages.filter((pkg) => pkg.serviceCategory === category);
}

export function getAboutSummary(): string {
  return readSiteContentSnapshot()?.aboutSummary ?? defaultAboutSummary;
}

export function getContactPaths(): ContactPath[] {
  const overridePaths = readSiteContentSnapshot()?.contactPaths;
  return Array.isArray(overridePaths) && overridePaths.length > 0
    ? (overridePaths as ContactPath[])
    : defaultContactPaths;
}