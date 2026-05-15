# Implementation Plan - Booking Intake

> **Status:** Ready for implementation
> **Source:** `web/docs/specs/booking-intake/spec.md` (v1.0)
> **Convention:** Each task is one implementation slice. Validate affected tests after each slice.

## Sprint Summary

| Sprint | Focus | Outcome |
| --- | --- | --- |
| 0 | Intake contract | Booking/contact request records and explicit status values are defined |
| 1 | Intake submission flow | Visitors can submit valid intake requests through deterministic tools |
| 2 | Owner workflow handoff | Submitted intake requests appear with correct state and confirmation behavior |

## Dependency Graph

```text
Sprint 0 (intake schema and status model)
  -> Sprint 1 (tool-backed intake creation and validation)
       -> Sprint 2 (confirmation behavior and owner follow-up handoff)
```

Each sprint is independently deployable.

```text
Sprint 2 -> Intake flows are connected to owner review and follow-up workflows
Sprint 1 -> Visitors can submit a validated intake request through chat
Sprint 0 -> Intake storage and state model exist but no submission flow yet
Current  -> Visitors cannot reliably turn intent into a structured request
```

## Requirement -> Sprint Mapping

| Requirement Group | Sprint | Coverage |
| --- | --- | --- |
| Intake fields and request states | 0 | Section 3, Section 4.3 |
| Tool-backed creation and validation | 1 | Section 4.1, Section 4.2 |
| Confirmation and workflow connection | 2 | Section 4.3, Sections 5-6 |

## Sprint 0 - Intake Schema and Status Model

> **Goal:** Define the stored request shape and the allowed booking-intake lifecycle states.
> **Spec ref:** Sections 2-4.3
> **Prerequisite:** Lead-qualification and data-schema baselines complete

### Task 0.1 - Define intake record validation

**What:** Add the record shape for contact details, desired service, preferred next step, and optional availability inputs.

| Item | Detail |
| --- | --- |
| **Create** | Intake record validation and required-field rules |
| **Spec** | Section 3, Section 4.1 |
| **Verify** | Invalid or partial requests remain in explicit invalid or draft-like states instead of being treated as submitted |

### Task 0.2 - Align intake status values

**What:** Use one canonical set of intake states across chat, API, tools, and admin surfaces.

| Item | Detail |
| --- | --- |
| **Create** | Lifecycle rules for `submitted`, `invalid`, `pending_review`, `confirmed`, and `closed` |
| **Spec** | Section 4.3 |
| **Tests (new)** | Allowed transitions and invalid transition rejection |

## Sprint 1 - Submission Flow and Validation

> **Goal:** Let a visitor submit a structured request through the chat experience.
> **Spec ref:** Section 4.1, Section 4.2
> **Prerequisite:** Sprint 0 complete, auth and conversation baselines available for optional persistence

### Task 1.1 - Implement intake creation tools

**What:** Add deterministic operations to create an intake request and validate required fields.

| Item | Detail |
| --- | --- |
| **Create** | `create_booking_intake` and intake-summary operations |
| **Spec** | Section 4.2 |
| **Verify** | Required contact and request fields are validated consistently |

### Task 1.2 - Add chat confirmation loop

**What:** Guide the visitor through missing fields, then confirm the final captured request back to them.

| Item | Detail |
| --- | --- |
| **Modify** | Chat prompting and final confirmation behavior |
| **Spec** | Section 4.1, Section 4.3 |
| **Tests (new)** | Valid submission, missing-field correction, exact summary reflection |

## Sprint 2 - Owner Workflow Handoff

> **Goal:** Make submitted intake requests useful for real follow-up work.
> **Spec ref:** Section 4.3, Sections 5-6
> **Prerequisite:** Sprint 1 complete, contact-followup and admin-dashboard baselines available

### Task 2.1 - Connect intake submission to follow-up creation

**What:** Automatically create or update the corresponding follow-up workflow state when an intake is submitted.

| Item | Detail |
| --- | --- |
| **Modify** | Intake-to-follow-up handoff logic |
| **Spec** | Section 4.3 |
| **Verify** | The system never implies a confirmed meeting unless the state is actually `confirmed` |

### Task 2.2 - Expose intake state to owner views

**What:** Make recent intake requests and their states visible in owner/admin retrieval surfaces.

| Item | Detail |
| --- | --- |
| **Modify** | Owner/admin retrieval queries and summaries |
| **Spec** | Sections 5-6 |
| **Tests (new)** | Stored state matches visitor confirmation and owner view output |