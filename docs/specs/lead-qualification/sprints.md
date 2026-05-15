# Implementation Plan - Lead Qualification

> **Status:** Ready for implementation
> **Source:** `web/docs/specs/lead-qualification/spec.md` (v1.0)
> **Convention:** Each task is one implementation slice. Validate affected tests after each slice.

## Sprint Summary

| Sprint | Focus | Outcome |
| --- | --- | --- |
| 0 | Qualification data model | The product can store structured lead context across multiple chat turns |
| 1 | Conversational qualification | The chatbot can start, update, and summarize lead qualification through tools |
| 2 | Workflow integration | Qualified lead summaries feed booking intake and owner review flows |

## Dependency Graph

```text
Sprint 0 (qualification schema and conversation state)
  -> Sprint 1 (tool-backed qualification flow)
       -> Sprint 2 (booking/admin handoff integration)
```

Each sprint is independently deployable.

```text
Sprint 2 -> Qualification is connected to downstream conversion workflows
Sprint 1 -> Qualification records can be collected and summarized in chat
Sprint 0 -> Qualification storage exists but no guided conversation yet
Current  -> Visitor context is not structured reliably
```

## Requirement -> Sprint Mapping

| Requirement Group | Sprint | Coverage |
| --- | --- | --- |
| Qualification record structure | 0 | Section 3, Section 4.1 |
| MCP-compatible qualification tools | 1 | Section 4.2 |
| Response behavior and downstream use | 1-2 | Section 4.3 |
| Security and tests | 0-2 | Sections 5-6 |

## Sprint 0 - Qualification Schema and State

> **Goal:** Make lead qualification a first-class conversation record rather than loose chat text.
> **Spec ref:** Sections 2-4.1
> **Prerequisite:** Auth-conversations and data-schema baselines complete

### Task 0.1 - Define qualification record fields

**What:** Add structured fields for business context, problem, desired outcome, service category, urgency, and optional future extensions.

| Item | Detail |
| --- | --- |
| **Create** | Qualification record shape and validation |
| **Spec** | Section 3, Section 4.1 |
| **Verify** | Partial records can be stored safely across multiple chat turns |

### Task 0.2 - Tie qualification state to conversations

**What:** Associate an in-progress qualification record with the current conversation so follow-up prompts remain coherent.

| Item | Detail |
| --- | --- |
| **Create** | Conversation-scoped qualification lifecycle |
| **Spec** | Section 4.1 |
| **Tests (new)** | Multi-turn field capture, partial-save recovery |

## Sprint 1 - Tool-Backed Qualification Flow

> **Goal:** Let the chatbot collect, normalize, and summarize qualification data through deterministic tools.
> **Spec ref:** Section 4.1, Section 4.2, Section 4.3
> **Prerequisite:** Sprint 0 complete, MCP tool contract baseline complete

### Task 1.1 - Implement qualification start and update tools

**What:** Add deterministic operations to create or update a qualification record from visitor input.

| Item | Detail |
| --- | --- |
| **Create** | `start_lead_qualification`, `update_lead_qualification`, and summary retrieval operations |
| **Spec** | Section 4.2 |
| **Verify** | User input remains treated as untrusted data and is normalized explicitly |

### Task 1.2 - Add chat prompting and summary behavior

**What:** Ask concise follow-up questions only when necessary and summarize the collected lead context back to the visitor.

| Item | Detail |
| --- | --- |
| **Modify** | Chat flow for underspecified business-need prompts |
| **Spec** | Section 4.1, Section 4.3 |
| **Tests (new)** | Missing-field follow-up, full-summary confirmation |

## Sprint 2 - Booking and Admin Handoff

> **Goal:** Turn qualification output into useful downstream workflow data.
> **Spec ref:** Section 4.3, Sections 5-6
> **Prerequisite:** Sprint 1 complete, booking-intake and admin-dashboard baselines available

### Task 2.1 - Pass qualification summaries into intake

**What:** Reuse the collected lead context when a visitor asks to move into booking or contact intake.

| Item | Detail |
| --- | --- |
| **Modify** | Handoff path from qualification summary to booking request prefill |
| **Spec** | Section 4.3 |
| **Verify** | The product never invents missing business details during the handoff |

### Task 2.2 - Surface qualification data to owner workflows

**What:** Make qualification summaries visible to owner-facing queues and follow-up flows.

| Item | Detail |
| --- | --- |
| **Modify** | Admin-facing retrieval and workflow connections |
| **Spec** | Sections 5-6 |
| **Tests (new)** | Stored summary matches visitor input exactly in downstream views |