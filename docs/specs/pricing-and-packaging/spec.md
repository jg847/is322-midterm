# Pricing & Packaging Feature Spec

> **Status:** Draft v1.0
> **Date:** 2026-03-12
> **Scope:** Clear explanation of pricing models, service packages, engagement
> structures, and how businesses should choose among them.

---

## 1. Problem Statement

Visitors who understand your services may still hesitate because they do not
understand how you price the work or how your offers are packaged. If pricing
and packaging remain vague, qualified leads slow down or leave.

---

## 2. Design Goals

1. **Clarity over ambiguity** — visitors should understand the shape of your
   offers without feeling misled.
2. **Business-fit guidance** — the chatbot should help a visitor choose the
   right package or engagement model.
3. **No false precision** — if exact quotes require discovery, the bot must say
   that clearly.
4. **Structured retrieval** — pricing and package data should come from authored
   structured content and MCP-compatible tools.

---

## 3. Feature Definition

The pricing-and-packaging feature must support:

1. Listing available service packages or engagement models.
2. Explaining what each package includes.
3. Clarifying when pricing is fixed, estimated, or discovery-dependent.
4. Helping a visitor compare options.

---

## 4. Functional Requirements

### 4.1 Content Model

Each pricing or package entry must support at least:

1. `slug`
2. `title`
3. `pricingModel`
4. `priceRange` or `startingAt`
5. `includedServices`
6. `idealClient`
7. `notes`
8. `status`

Canonical `pricingModel` values should include at least:

1. `fixed`
2. `starting_at`
3. `estimated_range`
4. `hourly`
5. `retainer`
6. `discovery_required`

### 4.2 MCP Tool Requirements

Pricing and package retrieval should use MCP-compatible tools where practical.

Required tool capabilities include:

1. List packages.
2. Load package details.
3. Compare two or more packages.

### 4.3 Response Requirements

The chatbot must:

1. State whether a price is fixed, estimated, or discovery-dependent.
2. Explain what is included.
3. Recommend the likely best option when enough context exists.

---

## 5. Security and Data Integrity

1. The chatbot must not invent prices or guarantees.
2. Pricing information must come from authored structured data.
3. If custom quoting is required, the chatbot must say so explicitly.

---

## 6. Testing Strategy

Required test coverage:

1. Package listing returns authored packages.
2. Package comparison returns the correct structured differences.
3. Discovery-dependent pricing is labeled correctly.
4. The chatbot can recommend an appropriate package when sufficient context exists.

---

## 7. Sprint Plan

| Sprint | Goal |
|--------|------|
| 0 | Define pricing/package schema and seed initial offers |
| 1 | Implement pricing retrieval and comparison tools |
| 2 | Connect pricing flows to booking and lead qualification |

---

## 8. Future Considerations

Deferred items:

1. Discount logic.
2. Organization-specific pricing.
3. Proposal generation.
4. Regional pricing variants.