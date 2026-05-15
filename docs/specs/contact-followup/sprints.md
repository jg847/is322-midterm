# Implementation Plan - Contact Follow-Up

> **Status:** Ready for implementation
> **Source:** `web/docs/specs/contact-followup/spec.md` (v1.0)
> **Convention:** Each task is one implementation slice. Validate affected tests after each slice.

## Sprint Summary

| Sprint | Focus | Outcome |
| --- | --- | --- |
| 0 | Follow-up state model | Follow-up records and status transitions are explicit and consistent |
| 1 | Follow-up tooling | The system can create, update, and summarize follow-up state deterministically |
| 2 | Owner workflow integration | Visitor confirmations and owner-facing follow-up views stay aligned |

## Dependency Graph

```text
Sprint 0 (follow-up states and lifecycle)
  -> Sprint 1 (tool-backed create, update, summary)
       -> Sprint 2 (owner notification and dashboard integration)
```

Each sprint is independently deployable.

```text
Sprint 2 -> Visitor and owner both see accurate post-submission state
Sprint 1 -> Follow-up records can be created and updated through deterministic tools
Sprint 0 -> Follow-up lifecycle exists but is not yet connected widely
Current  -> Post-submission handling is ambiguous or manual
```

## Requirement -> Sprint Mapping

| Requirement Group | Sprint | Coverage |
| --- | --- | --- |
| Follow-up states | 0 | Section 4.1 |
| MCP-compatible follow-up tools | 1 | Section 4.2 |
| Visitor confirmation and owner workflow behavior | 2 | Section 4.3 |
| Security and tests | 0-2 | Sections 5-6 |

## Sprint 0 - Follow-Up State Model

> **Goal:** Define the canonical follow-up lifecycle and how it maps to lead and intake events.
> **Spec ref:** Sections 2-4.1
> **Prerequisite:** Lead-qualification and booking-intake state baselines complete

### Task 0.1 - Define follow-up record structure

**What:** Add a first-class follow-up record tied to leads, intake requests, or direct contact requests.

| Item | Detail |
| --- | --- |
| **Create** | Follow-up record validation and linkage fields |
| **Spec** | Section 3, Section 4.1 |
| **Verify** | Each follow-up record points to a real source request or conversation context |

### Task 0.2 - Lock allowed state transitions

**What:** Define how `submitted`, `validated`, `owner_notified`, `awaiting_response`, and `closed` transition safely.

| Item | Detail |
| --- | --- |
| **Create** | Transition rules and invalid-transition guards |
| **Spec** | Section 4.1 |
| **Tests (new)** | Valid state progression, invalid state jump rejection |

## Sprint 1 - Tooling and Visitor Confirmation

> **Goal:** Make follow-up state deterministic and inspectable through tool operations.
> **Spec ref:** Section 4.2, Section 4.3
> **Prerequisite:** Sprint 0 complete, MCP tool contract baseline complete

### Task 1.1 - Implement follow-up operations

**What:** Add create, update, and summary operations for follow-up state.

| Item | Detail |
| --- | --- |
| **Create** | `create_followup_record`, `update_followup_status`, and summary retrieval operations |
| **Spec** | Section 4.2 |
| **Verify** | Returned summaries always reflect stored follow-up state exactly |

### Task 1.2 - Align visitor-facing confirmation messages

**What:** Confirm submission and next-step messaging based only on actual recorded follow-up status.

| Item | Detail |
| --- | --- |
| **Modify** | Chat confirmation behavior after lead and intake submission |
| **Spec** | Section 4.3 |
| **Tests (new)** | Submitted confirmation, awaiting-response message, closed-state message |

## Sprint 2 - Owner Notification and Dashboard Integration

> **Goal:** Connect follow-up state to owner-facing operational workflows.
> **Spec ref:** Sections 5-6
> **Prerequisite:** Sprint 1 complete, admin-dashboard baseline complete

### Task 2.1 - Add owner notification triggers

**What:** Mark when a follow-up item has been surfaced to the owner or admin workflow.

| Item | Detail |
| --- | --- |
| **Modify** | Owner-notified transition logic and retrieval filters |
| **Spec** | Section 4.1 item 3, Section 5 |
| **Verify** | Notifications do not expose protected data beyond authorized boundaries |

### Task 2.2 - Surface follow-up queues in admin views

**What:** Make the owner-facing dashboard able to summarize follow-up state and pending work.

| Item | Detail |
| --- | --- |
| **Modify** | Dashboard summary queries for follow-up status |
| **Spec** | Sections 5-6 |
| **Tests (new)** | Owner views show correct counts and states; unauthorized access fails |