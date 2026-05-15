# Implementation Plan - Business Fit Assistant

> **Status:** Ready for implementation
> **Source:** `web/docs/specs/business-fit-assistant/spec.md` (v1.0)
> **Convention:** Each task is one implementation slice. Validate affected tests after each slice.

## Sprint Summary

| Sprint | Focus | Outcome |
| --- | --- | --- |
| 0 | Matching contract | The feature can normalize a business need and compare it against authored services and proof |
| 1 | Recommendation engine | Ordered business-fit matches are available through deterministic logic and tools |
| 2 | Conversational guidance | Chat responses explain the best fits, uncertainty, and next-step actions |

## Dependency Graph

```text
Sprint 0 (matching inputs and dependencies)
  -> Sprint 1 (match scoring and tool output)
       -> Sprint 2 (chat recommendations and follow-up actions)
```

Each sprint is independently deployable.

```text
Sprint 2 -> Business-fit recommendations work end to end in chat
Sprint 1 -> Ordered matches and rationale are available through tools
Sprint 0 -> Matching inputs and dependencies are defined but no user-facing recommendations yet
Current  -> Service discovery depends on manual interpretation only
```

## Requirement -> Sprint Mapping

| Requirement Group | Sprint | Coverage |
| --- | --- | --- |
| Inputs and matching logic | 0-1 | Section 4.1, Section 4.2 |
| MCP-compatible matching tools | 1 | Section 4.3 |
| Output structure and actionability | 2 | Section 4.4 |
| Integrity and tests | 1-2 | Sections 5-6 |

## Sprint 0 - Matching Inputs and Dependencies

> **Goal:** Define the scored inputs and data sources that business-fit recommendations depend on.
> **Spec ref:** Sections 2-4.2
> **Prerequisite:** About-services and case-studies content baselines complete

### Task 0.1 - Normalize request input

**What:** Convert natural-language business need text into normalized matching criteria.

| Item | Detail |
| --- | --- |
| **Create** | Request-normalization contract for need summary, outcomes, support type, and missing-information flags |
| **Spec** | Section 4.1 |
| **Verify** | Free-form requests normalize into deterministic fields without fabricating details |

### Task 0.2 - Define scoring sources

**What:** Map the normalized request to the authored service, expertise, delivery, and proof fields it can score against.

| Item | Detail |
| --- | --- |
| **Create** | Match-source contract tied to services, expertise areas, delivery formats, and proof points |
| **Spec** | Section 4.2 |
| **Verify** | Every recommendation factor traces back to authored source data |

## Sprint 1 - Recommendation Engine and Tool Layer

> **Goal:** Produce ordered business-fit matches with rationale and confidence boundaries.
> **Spec ref:** Section 3, Section 4.2, Section 4.3
> **Prerequisite:** Sprint 0 complete

### Task 1.1 - Implement match scoring

**What:** Score service and expertise candidates using overlap rules instead of free-form generation.

| Item | Detail |
| --- | --- |
| **Create** | Deterministic matcher with ordered results and rationale fields |
| **Spec** | Section 3, Section 4.2 |
| **Tests (new)** | Training-first request, strategy-first request, mixed training-plus-implementation request |

### Task 1.2 - Expose MCP-compatible recommendation tool

**What:** Register the business-fit operation as a tool with ordered match and confidence output.

| Item | Detail |
| --- | --- |
| **Create** | `recommend_business_fit` tool with request, result, and missing-evidence schema |
| **Spec** | Section 4.3 |
| **Verify** | Tool returns missing-information indicators when evidence is incomplete |

## Sprint 2 - Chat Guidance and Follow-Up Actions

> **Goal:** Turn recommendation output into commercially useful guidance inside the chat experience.
> **Spec ref:** Section 4.4, Sections 5-6
> **Prerequisite:** Sprint 1 complete, about-services chat routing complete

### Task 2.1 - Route business-fit questions to the matcher

**What:** Detect recommendation-style requests and route them to the deterministic business-fit tool.

| Item | Detail |
| --- | --- |
| **Modify** | Chat intent detection and tool invocation for business-fit prompts |
| **Spec** | Section 3, Section 4.4 |
| **Tests (new)** | Training recommendation prompt, strategy recommendation prompt, ambiguous request prompt |

### Task 2.2 - Add next-step and uncertainty handling

**What:** Present best-fit services, concise rationale, and a next step without overstating certainty.

| Item | Detail |
| --- | --- |
| **Modify** | Response composer for recommendation explanations and follow-up suggestions |
| **Spec** | Section 4.4, Sections 5-6 |
| **Verify** | Responses never claim unsupported capabilities or invented outcomes |