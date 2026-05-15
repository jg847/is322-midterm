# Implementation Plan - Case Studies

> **Status:** Ready for implementation
> **Source:** `web/docs/specs/case-studies/spec.md` (v1.0)
> **Convention:** Each task is one implementation slice. Validate affected tests after each slice.

## Sprint Summary

| Sprint | Focus | Outcome |
| --- | --- | --- |
| 0 | Proof-content baseline | Approved case studies exist as structured, privacy-safe proof records |
| 1 | Retrieval tools | Case-study listing, lookup, and filtering are deterministic and tool-backed |
| 2 | Trust-answer integration | The chatbot can answer credibility questions with concise proof grounded in approved case studies |

## Dependency Graph

```text
Sprint 0 (case-study schema and seed content)
  -> Sprint 1 (retrieval tools and filtering)
       -> Sprint 2 (credibility answers and proof-to-service linking)
```

Each sprint is independently deployable.

```text
Sprint 2 -> Credibility and service-proof answers work in chat
Sprint 1 -> Case studies are available through deterministic retrieval tools
Sprint 0 -> Approved case-study content exists but is not yet surfaced widely
Current  -> Proof handling is ad hoc or absent
```

## Requirement -> Sprint Mapping

| Requirement Group | Sprint | Coverage |
| --- | --- | --- |
| Content model and approval-safe records | 0 | Section 3, Section 5 |
| Retrieval and MCP-compatible access | 1 | Section 4.1, Section 4.2 |
| Credibility answers and tests | 2 | Section 4.1 item 4, Section 6 |

## Sprint 0 - Structured Proof Baseline

> **Goal:** Create approved, privacy-safe proof content that can support service claims.
> **Spec ref:** Sections 2-3, Section 5
> **Prerequisite:** About-services schema baseline complete

### Task 0.1 - Define case-study record validation

**What:** Create the implementation-ready structure for approved case-study records.

| Item | Detail |
| --- | --- |
| **Create** | Validation for slug, client context, problem, approach, outcome, services, evidence, and status |
| **Spec** | Section 3 |
| **Verify** | Sensitive or incomplete records fail validation or remain non-public |

### Task 0.2 - Seed the approved proof set

**What:** Add the initial set of approved case studies that public chat can reference later.

| Item | Detail |
| --- | --- |
| **Create** | Approved case-study content set tied to services and outcomes |
| **Spec** | Section 4.1, Section 5 |
| **Verify** | Only approved authored content can be exposed |

## Sprint 1 - Retrieval Tools

> **Goal:** Enable deterministic case-study lookup, listing, and filtering.
> **Spec ref:** Section 4.1, Section 4.2
> **Prerequisite:** Sprint 0 complete, MCP tool contract baseline complete

### Task 1.1 - Implement list and lookup operations

**What:** Add operations to list all case studies and retrieve one by name or slug.

| Item | Detail |
| --- | --- |
| **Create** | List-case-studies and get-case-study operations |
| **Spec** | Section 4.1 items 1-2 |
| **Tests (new)** | Full listing, slug lookup, unknown slug fallback |

### Task 1.2 - Add service and topic filtering tools

**What:** Support service-based and topic-based proof retrieval through MCP-compatible tools.

| Item | Detail |
| --- | --- |
| **Create** | `list_case_studies` and `get_case_study_proof` tool layer |
| **Spec** | Section 4.1 item 3, Section 4.2 |
| **Verify** | Returned evidence always maps to approved content |

## Sprint 2 - Trust Answers and Proof Linking

> **Goal:** Use case studies as the primary proof source for credibility-oriented chat responses.
> **Spec ref:** Section 4.1 item 4, Sections 5-6
> **Prerequisite:** Sprint 1 complete, about-services chat integration complete

### Task 2.1 - Link proof to service recommendations

**What:** When a service is recommended or a trust question is asked, attach the best supporting case-study snippets.

| Item | Detail |
| --- | --- |
| **Modify** | Response composition for trust and service-proof answers |
| **Spec** | Section 4.1 item 4 |
| **Tests (new)** | Credibility question, service recommendation with proof support |

### Task 2.2 - Keep proof concise and privacy-safe

**What:** Present case-study evidence in a concise way without leaking sensitive client details.

| Item | Detail |
| --- | --- |
| **Modify** | Proof summarization and redaction rules |
| **Spec** | Sections 5-6 |
| **Verify** | The chat never invents metrics or exposes unapproved client information |