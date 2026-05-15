# Contact Follow-Up Feature Spec

> **Status:** Draft v1.0
> **Date:** 2026-03-12
> **Scope:** Follow-up behavior after a lead, intake, or booking request is
> submitted through the chatbot.

---

## 1. Problem Statement

Capturing a lead is only useful if the visitor and the owner both know what
happens next. Without structured follow-up behavior, submissions can disappear
into uncertainty and trust drops.

---

## 2. Design Goals

1. **Clear next steps** — the visitor should know what happens after submission.
2. **Operational reliability** — the owner should receive the information needed
   for follow-up.
3. **Structured status handling** — follow-up states should be explicit and
   trackable.
4. **Tool-backed workflow** — deterministic follow-up actions should use
   MCP-compatible tools where practical.

---

## 3. Feature Definition

The contact-followup feature must define what happens after:

1. A lead qualification flow completes.
2. A booking intake request is submitted.
3. A user asks to be contacted.

Possible outcomes include:

1. Visitor confirmation.
2. Owner notification.
3. Follow-up status creation.
4. Optional reminder or summary generation.

---

## 4. Functional Requirements

### 4.1 Follow-Up States

The system must support exactly these follow-up states:

1. `submitted`
2. `validated`
3. `owner_notified`
4. `awaiting_response`
5. `closed`

Minimum transition rules:

1. `submitted` -> `validated` when the follow-up record passes validation and
   is accepted into the workflow.
2. `validated` -> `owner_notified` when the request has been surfaced to the
   authorized owner/admin workflow.
3. `owner_notified` -> `awaiting_response` when the system is waiting on a
   human response or next action.
4. `submitted`, `validated`, `owner_notified`, or `awaiting_response` ->
   `closed` when the workflow is completed, intentionally abandoned, or
   resolved without further action.
5. Backward transitions should not occur during normal operation; if repair or
   migration is needed, it must be treated as an explicit admin correction.

### 4.2 MCP Tool Requirements

Follow-up behavior should use MCP-compatible tools where practical.

Required tool capabilities include:

1. Create a follow-up record.
2. Update a follow-up status.
3. Retrieve a summary of follow-up actions for an intake or lead.

### 4.3 Response Requirements

The chatbot must:

1. Confirm that a request was submitted.
2. Explain the next step without overstating certainty.
3. Avoid implying a human response has already happened unless the system knows it has.

---

## 5. Security and Data Integrity

1. Follow-up data must be scoped to authorized owner/admin workflows.
2. Visitor-facing confirmations must reflect actual recorded state.
3. Notifications or follow-up summaries must not expose protected data broadly.

---

## 6. Testing Strategy

Required test coverage:

1. A valid intake creates the correct follow-up record.
2. Follow-up states transition correctly.
3. Visitor confirmation messages match the stored status.
4. MCP-backed follow-up tools return consistent state.

---

## 7. Sprint Plan

| Sprint | Goal |
|--------|------|
| 0 | Define follow-up states and data model |
| 1 | Implement follow-up tools and confirmation UX |
| 2 | Add owner notification and review flows |

---

## 8. Future Considerations

Deferred items:

1. Email automation.
2. SMS reminders.
3. SLA timing rules.
4. External CRM synchronization.