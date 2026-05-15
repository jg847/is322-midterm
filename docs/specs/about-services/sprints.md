# Implementation Plan - About & Services

> **Status:** Ready for implementation
> **Source:** `web/docs/specs/about-services/spec.md` (v1.0)
> **Convention:** Each task is one implementation slice. Validate affected tests after each slice.

## Sprint Summary

| Sprint | Focus | Outcome |
| --- | --- | --- |
| 0 | Structured content baseline | Authored about, service, proof, and contact records exist in a stable schema |
| 1 | Retrieval tools | MCP-compatible retrieval returns published content deterministically |
| 2 | Chat integration and handoff | Chat answers about you, your services, proof, and contact paths with clear next steps |

## Dependency Graph

```text
Sprint 0 (content schema and seed data)
  -> Sprint 1 (retrieval tools and filtering)
       -> Sprint 2 (chat routing, proof presentation, contact handoff)
```

Each sprint is independently deployable.

```text
Sprint 2 -> Full about/services assistant with proof and contact handoff
Sprint 1 -> Published content is retrievable via tools but not fully surfaced in chat
Sprint 0 -> Source content is structured and publishable but not yet conversational
Current  -> Static or partial manual responses only
```

## Requirement -> Sprint Mapping

| Requirement Group | Sprint | Coverage |
| --- | --- | --- |
| Content model and service fields | 0 | Section 3, Section 3.1, Section 3.2 |
| Retrieval behavior and MCP tools | 1 | Section 4.2, Section 4.3 |
| Response behavior and freshness rules | 2 | Section 4.4, Section 4.5 |
| Security and tests | 0-2 | Sections 5-6 across all sprints |

## Sprint 0 - Content Schema and Authored Seed

> **Goal:** Establish the published data foundation for about, services, proof, and contact content.
> **Spec ref:** Sections 2-3, Section 4.5
> **Prerequisite:** Data-schema and setup-bootstrap sprint baselines complete

### Task 0.1 - Define record shapes

**What:** Create implementation-ready shapes for service, proof, contact, and about summary content.

| Item | Detail |
| --- | --- |
| **Create** | Service, proof, and contact record validation aligned to the shared schema |
| **Spec** | Section 3, Section 3.1, Section 3.2 |
| **Verify** | Invalid or incomplete records fail validation cleanly |

### Task 0.2 - Seed the initial published content

**What:** Add the initial authored entries that the product will expose publicly.

| Item | Detail |
| --- | --- |
| **Create** | About summary, service entries, proof entries, and contact pathways |
| **Spec** | Section 4.1, Section 4.5 |
| **Verify** | Only `published` records are eligible for public retrieval |

## Sprint 1 - Retrieval Tools

> **Goal:** Expose deterministic retrieval for public business content.
> **Spec ref:** Section 4.2, Section 4.3
> **Prerequisite:** Sprint 0 complete, MCP tool contract baseline complete

### Task 1.1 - Implement content lookup operations

**What:** Add retrieval operations for about summary, service listing, service lookup, and proof lookup.

| Item | Detail |
| --- | --- |
| **Create** | About summary loader, list-services, get-service, and proof retrieval operations |
| **Spec** | Section 4.2 items 1-5 |
| **Tests (new)** | Service list, service lookup, proof lookup, missing-content fallback |

### Task 1.2 - Expose MCP-compatible tools

**What:** Register public tools for the retrieval operations with stable schemas and published-only filtering.

| Item | Detail |
| --- | --- |
| **Create** | `get_about_summary`, `list_services`, `get_service`, `get_service_proof`, `get_contact_paths` tool layer |
| **Spec** | Section 4.3 |
| **Verify** | Tools never return draft or failed audio-derived updates |

## Sprint 2 - Chat Integration and Contact Handoff

> **Goal:** Make the public chat reliably answer service-discovery questions and point visitors toward the next step.
> **Spec ref:** Section 4.1, Section 4.4, Section 4.5
> **Prerequisite:** Sprint 1 complete, UI and chat routing baseline complete

### Task 2.1 - Route public content questions to tools

**What:** Detect who-you-are, services, trust, and contact questions and route them to the right deterministic retrieval path.

| Item | Detail |
| --- | --- |
| **Modify** | Chat routing and response composition for about/services questions |
| **Spec** | Section 4.1, Section 4.4 |
| **Tests (new)** | About query, training-service query, trust query, contact query |

### Task 2.2 - Add freshness and proof presentation rules

**What:** Prefer the latest published content, include supporting proof, and end with a clear next step.

| Item | Detail |
| --- | --- |
| **Modify** | Response builder for proof snippets and contact handoff |
| **Spec** | Section 4.4, Section 4.5, Sections 5-6 |
| **Verify** | Responses stay grounded in published content and degrade gracefully when content is missing |