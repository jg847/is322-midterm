# Business Fit Assistant Feature Spec

> **Status:** Draft v1.0
> **Date:** 2026-03-12
> **Scope:** A higher-value chatbot feature that maps business needs to your
> training, strategic advice, and development support services.

---

## 1. Problem Statement

Listing services is useful, but it does not go far enough. A strong business
site should help a visitor answer a better question:

"Based on what my business needs, which of your services are most relevant?"

This matters for:

1. Business owners evaluating whether to contact you.
2. Teams looking for training or coaching.
3. Organizations deciding whether they need strategic advice, implementation
   support, or both.

The system needs a feature that can turn your authored service content into
tailored, decision-oriented guidance.

---

## 2. Design Goals

1. **Evidence-based matching** — recommendations must be tied to real service
   definitions, expertise areas, and proof points.
2. **Actionable guidance** — the output should help the visitor decide what to
   ask next or whether to contact you.
3. **No inflated claims** — the assistant must not overstate your capabilities
   beyond the authored business-facing evidence.
4. **Commercial usefulness** — this feature should make the site more useful
   than a normal static services page.

---

## 3. Feature Definition

The business fit assistant must support prompts such as:

1. "We need team training on product thinking. Can you help?"
2. "Which of your services fit a company that needs strategic advice?"
3. "We need development support for a web platform. What should we look at?"
4. "Which offer is best if our team needs both training and implementation help?"

The feature must return:

1. A ranked or ordered set of relevant services, expertise areas, or proof
   points.
2. A short explanation of why each item matches.
3. A confidence boundary when information is incomplete.

---

## 4. Functional Requirements

### 4.1 Inputs

The feature must accept:

1. Short natural-language business need descriptions.
2. Lists of desired outcomes or support types.
3. Pasted internal brief summaries or job-to-be-done descriptions.

### 4.2 Matching Logic

The feature must evaluate the request against structured business-facing data
using:

1. Service-to-need overlap.
2. Expertise-area overlap.
3. Delivery-format relevance.
4. Proof-point or credibility relevance.

The default matching contract should remain deterministic and explainable.
Minimum expectations include:

1. Service-to-need overlap is the strongest factor.
2. Expertise-area overlap is the secondary factor.
3. Delivery-format relevance adjusts the ordering but should not outweigh a
   strong service match by itself.
4. Proof relevance strengthens confidence when supporting evidence exists.
5. Missing-evidence indicators must be returned when a recommendation lacks
   enough authored proof or the request is too underspecified.

Implementations may choose the exact scoring formula, but they must preserve a
stable ordering policy and document their match weights in tests or tool
fixtures.

### 4.3 MCP Tool Requirements

Business-fit recommendations should use MCP-compatible tools where practical.

Required tool capabilities include:

1. Accept a business-need summary.
2. Return ordered service or expertise matches.
3. Return rationale fields tied to authored service and proof content.
4. Return confidence or missing-information indicators when evidence is
   incomplete.

### 4.4 Outputs

The response must include:

1. Top matching services or expertise areas.
2. A brief rationale for each match.
3. A note about missing evidence where appropriate.
4. A next step, such as reading more about a service or contacting you.

Example acceptable output shape:

```text
Best fits:
1. Strategic Advisory
   Why: Best aligned with your need for prioritization, decision support, and planning.
2. Development Support
   Why: Relevant if you also need implementation help after the strategy work.

Next step:
Ask for contact details or request a more specific recommendation.
```

Example deterministic matching expectations:

1. A training-focused request should rank training-oriented services above
   strategy or implementation-only services.
2. A strategy-focused request should rank advisory services above general
   development support unless the prompt explicitly asks for implementation.
3. A mixed request may return multiple strong matches, but the rationale must
   explain why each one appears.

---

## 5. Security and Integrity

1. The system must never claim capabilities that are not present in the authored
   business-facing source data.
2. Business need text supplied by a user must be treated as untrusted input.
3. The assistant must not fabricate client outcomes, certifications, or case
   study results.

---

## 6. Testing Strategy

Required test scenarios:

1. A training-focused request returns training-related services first.
2. A strategic-advice request returns strategy-oriented services first.
3. Missing evidence is called out instead of being invented.
4. Matching explanations reference real service or proof-point fields.
5. MCP-backed business-fit tools return ordered matches with explicit rationale
   fields.

---

## 7. Sprint Plan

| Sprint | Goal |
|--------|------|
| 0 | Define matching inputs and structured about-and-services dependencies |
| 1 | Implement business-fit matching logic and chat responses |
| 2 | Add ranking refinement and richer follow-up actions |

---

## 8. Future Considerations

Deferred items:

1. Lead qualification flows.
2. Meeting request intake.
3. Visitor segmentation by company type or problem category.
4. Analytics on which service needs visitors ask about most.