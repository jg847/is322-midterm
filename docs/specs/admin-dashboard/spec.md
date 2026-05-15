# Admin Dashboard Feature Spec

> **Status:** Draft v1.0
> **Date:** 2026-03-12
> **Scope:** Owner-facing operational dashboard for reviewing leads, bookings,
> conversation trends, publishing activity, and system state.

---

## 1. Problem Statement

As the chatbot collects leads, bookings, conversations, and published updates,
the owner needs one place to review operational state. Without that, the system
becomes harder to manage and easier to neglect.

Because the repository is intended to be cloned by other owners, the dashboard
must work as the admin control surface for each adopter's own deployment rather
than assuming a single global owner.

---

## 2. Design Goals

1. **Operational visibility** — the owner should quickly see what needs attention.
2. **Safe access** — dashboard data must be restricted to authorized roles.
3. **Actionable summaries** — the dashboard should emphasize leads, bookings,
   content updates, and conversation signals that matter.
4. **Tool-backed data access** — dashboard data retrieval should use
   MCP-compatible tools where practical.

---

## 3. Feature Definition

The admin dashboard must provide visibility into at least:

1. New leads and booking requests.
2. Follow-up state.
3. Recent desktop publishing activity.
4. Conversation or question trends.
5. Basic system health or operational warnings if exposed.

---

## 4. Functional Requirements

### 4.1 Dashboard Sections

The dashboard should support sections such as:

1. Lead queue.
2. Booking queue.
3. Follow-up status summary.
4. Publishing activity.
5. Conversation analytics or topic summary.

### 4.2 MCP Tool Requirements

Admin retrieval should use MCP-compatible tools where practical.

Required tool capabilities include:

1. List recent leads and bookings.
2. Summarize follow-up states.
3. Retrieve recent content publishing actions.
4. Return aggregate conversation metrics or trends.

### 4.3 Dashboard Data Contract

The admin dashboard contract must define stable retrieval shapes for the core
sections.

Minimum expectations include:

1. Lead queue entries include at least `leadId`, business context summary,
   recommended service category, urgency, status, and `updatedAt`.
2. Booking queue entries include at least `intakeId`, contact summary,
   requested service, preferred next step, status, and `updatedAt`.
3. Follow-up summaries include explicit state counts for at least
   `submitted`, `validated`, `owner_notified`, `awaiting_response`, and
   `closed`.
4. Publishing activity entries include at least `publishJobId`, `contentType`,
   job status, requested-by actor, and last update time.
5. Conversation metrics or trends must declare the time window and what is
   being measured, such as total conversations, active conversations, or top
   requested topics.
6. Queue-style views should default to newest-first ordering unless the
   implementation documents a different sort order explicitly.
7. If pagination or filtering is supported, the contract must define the
   paging cursor or page fields and the supported filter keys.

---

## 5. Security and Data Integrity

1. The dashboard must be restricted to owner or admin roles.
2. Protected user, lead, and conversation data must not leak to public routes.
3. Summary metrics must reflect actual stored records.
4. A cloned deployment must only expose that deployment's own operational data
   to its configured owner/admin users.

---

## 6. Testing Strategy

Required test coverage:

1. Unauthorized users cannot access dashboard data.
2. Dashboard queries return correct summaries.
3. MCP-backed admin tools enforce authorization.
4. Lead, booking, and publishing counts match stored data.

---

## 7. Sprint Plan

| Sprint | Goal |
|--------|------|
| 0 | Define dashboard sections and admin data contracts |
| 1 | Implement protected dashboard retrieval tools |
| 2 | Add the dashboard UI and operational summaries |

---

## 8. Future Considerations

Deferred items:

1. Multi-admin roles.
2. Custom dashboard widgets.
3. Exportable reports.
4. Alert thresholds and notifications.