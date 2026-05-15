# Implementation Plan - Admin Dashboard

> **Status:** Ready for implementation
> **Source:** `web/docs/specs/admin-dashboard/spec.md` (v1.0)
> **Convention:** Each task is one implementation slice. Validate affected tests after each slice.

## Sprint Summary

| Sprint | Focus | Outcome |
| --- | --- | --- |
| 0 | Protected admin data contracts | The owner/admin dashboard has a stable, deployment-scoped data model |
| 1 | Retrieval and aggregation | Lead, booking, follow-up, publishing, and conversation summaries are available through protected tools |
| 2 | Dashboard UI | The owner/admin can view the operational state through a secure dashboard surface |

## Dependency Graph

```text
Sprint 0 (dashboard sections and protected contracts)
  -> Sprint 1 (retrieval tools and summaries)
       -> Sprint 2 (dashboard UI and operational views)
```

Each sprint is independently deployable.

```text
Sprint 2 -> Owner/admin users can inspect operational state through a dashboard UI
Sprint 1 -> Protected dashboard summaries are available through tools and API paths
Sprint 0 -> Dashboard data boundaries and sections are defined but not surfaced yet
Current  -> Operational visibility is fragmented or absent
```

## Requirement -> Sprint Mapping

| Requirement Group | Sprint | Coverage |
| --- | --- | --- |
| Dashboard sections and protected scope | 0 | Section 3, Section 4.1, Section 5 |
| MCP-compatible retrieval | 1 | Section 4.2 |
| UI and tests | 2 | Sections 5-6 |

## Sprint 0 - Protected Admin Data Contracts

> **Goal:** Define the deployment-scoped dashboard sections and the data each one can expose.
> **Spec ref:** Sections 2-5
> **Prerequisite:** Auth-conversations, lead, booking, follow-up, and publishing schemas available

### Task 0.1 - Define dashboard section models

**What:** Establish the record shapes for lead queue, booking queue, follow-up summary, publishing activity, and conversation metrics.

| Item | Detail |
| --- | --- |
| **Create** | Dashboard summary contracts per section |
| **Spec** | Section 3, Section 4.1 |
| **Verify** | Each summary is scoped to the current deployment only |

### Task 0.2 - Enforce owner/admin access rules

**What:** Lock the authorization boundary before any dashboard data is exposed.

| Item | Detail |
| --- | --- |
| **Create** | Authorization policy for dashboard operations |
| **Spec** | Section 5 |
| **Tests (new)** | Unauthorized access rejection, deployment-scope isolation |

## Sprint 1 - Retrieval and Aggregation Layer

> **Goal:** Make dashboard data available through deterministic, protected queries.
> **Spec ref:** Section 4.2
> **Prerequisite:** Sprint 0 complete, MCP and API contract baselines complete

### Task 1.1 - Implement operational summary queries

**What:** Add retrieval operations for recent leads, bookings, follow-up counts, publishing jobs, and conversation trends.

| Item | Detail |
| --- | --- |
| **Create** | Protected dashboard query layer and aggregate calculators |
| **Spec** | Section 4.2 items 1-4 |
| **Verify** | Counts and summaries match the underlying stored records |

### Task 1.2 - Expose MCP-compatible admin tools

**What:** Register owner/admin-only tools for the dashboard retrieval layer.

| Item | Detail |
| --- | --- |
| **Create** | Admin summary tool registration with role enforcement |
| **Spec** | Section 4.2 |
| **Tests (new)** | Authorized owner access, unauthorized public/user access |

## Sprint 2 - Dashboard UI and Operational Views

> **Goal:** Present the operational state through a protected owner/admin interface.
> **Spec ref:** Sections 4.1, 5, 6
> **Prerequisite:** Sprint 1 complete, UI baseline complete

### Task 2.1 - Build dashboard sections

**What:** Add the owner-facing views for lead queue, booking queue, follow-up summary, publishing activity, and conversation metrics.

| Item | Detail |
| --- | --- |
| **Create** | Protected dashboard UI views and section states |
| **Spec** | Section 4.1 |
| **Verify** | Empty, loading, and unauthorized states are explicit |

### Task 2.2 - Align UI with protected retrieval

**What:** Ensure the dashboard only renders data returned by authorized queries and degrades safely when access fails.

| Item | Detail |
| --- | --- |
| **Modify** | Dashboard data loading and error presentation |
| **Spec** | Sections 5-6 |
| **Tests (new)** | Authorized render, unauthorized render, count accuracy across sections |