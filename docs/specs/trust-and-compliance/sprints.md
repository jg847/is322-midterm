# Implementation Plan - Trust and Compliance

> **Status:** Ready for implementation
> **Source:** `web/docs/specs/trust-and-compliance/spec.md` (v1.0)
> **Convention:** Each task is one implementation slice. Validate affected tests after each slice.

## Sprint Summary

| Sprint | Focus | Outcome |
| --- | --- | --- |
| 0 | Policy baseline | Protected data classes, retention expectations, and role boundaries are explicit |
| 1 | Enforcement | Routes, tools, and owner workflows enforce the documented authorization and disclosure rules |
| 2 | Retention and verification | Deletion, retention, and compliance checks are implemented and testable |

## Dependency Graph

```text
Sprint 0 (data classes, retention rules, role matrix)
  -> Sprint 1 (authorization and disclosure enforcement)
       -> Sprint 2 (retention workflows and verification coverage)
```

Each sprint is independently deployable.

```text
Sprint 2 -> Protected-data handling is enforced and testable across the platform
Sprint 1 -> Authorization and disclosure rules are active at routes and tools
Sprint 0 -> Policy boundaries are explicit but not yet fully enforced
Current  -> Trust expectations rely too heavily on convention
```

## Requirement -> Sprint Mapping

| Requirement Group | Sprint | Coverage |
| --- | --- | --- |
| Consent, disclosure, retention, and authorization rules | 0 | Section 4.1, Section 4.2, Section 4.3 |
| MCP, route, and UI enforcement | 1 | Section 4.4, Section 5 |
| Verification coverage and lifecycle workflows | 2 | Section 6 |

## Sprint 0 - Policy Baseline

> **Goal:** Define the product-wide trust rules before feature surfaces rely on them.
> **Spec ref:** Sections 2-5
> **Prerequisite:** System, data-schema, auth, and setup-bootstrap baselines complete

### Task 0.1 - Define protected data classes and role boundaries

**What:** Categorize account data, conversations, lead/intake records, audio artifacts, and admin views by sensitivity and access role.

| Item | Detail |
| --- | --- |
| **Create** | Protected-data classification matrix and role-access mapping |
| **Spec** | Section 3, Section 4.3 |
| **Verify** | Public, user, owner_admin, and trusted_admin boundaries are explicit and consistent |

### Task 0.2 - Define retention and disclosure rules

**What:** Document the minimum retention and disclosure expectations for conversations, lead/intake records, audio, and transcripts.

| Item | Detail |
| --- | --- |
| **Create** | Retention and disclosure policy baseline |
| **Spec** | Section 4.1, Section 4.2 |
| **Verify** | The product does not imply privacy guarantees it cannot enforce |

### Task 0.3 - Define provider disclosure and transfer boundaries

**What:** Document when user prompts may be sent to the approved Anthropic-backed assistant path and which protected data classes must never be sent implicitly.

| Item | Detail |
| --- | --- |
| **Create** | Provider disclosure and transfer-boundary policy |
| **Spec** | Section 3, Section 4.1, Section 5 |
| **Verify** | Provider-backed chat behavior is disclosed and protected data transfer rules are explicit |

## Sprint 1 - Enforcement Across Routes and Tools

> **Goal:** Apply trust rules at the actual read/write boundaries.
> **Spec ref:** Section 4.4, Section 5
> **Prerequisite:** Sprint 0 complete, API and MCP tool contract baselines complete

### Task 1.1 - Enforce authorization at data boundaries

**What:** Check authorization where protected records are read or mutated, not only in UI navigation.

| Item | Detail |
| --- | --- |
| **Modify** | Route guards, tool guards, and owner workflow boundaries |
| **Spec** | Section 5 items 1-3 |
| **Tests (new)** | Unauthorized read rejection, unauthorized mutation rejection, cross-user access rejection |

### Task 1.2 - Add disclosure and consent surfaces

**What:** Present clear disclosure when data is collected or persisted through the product.

| Item | Detail |
| --- | --- |
| **Modify** | User-facing collection points and confirmation messaging |
| **Spec** | Section 4.1 |
| **Verify** | Collected or saved data is never hidden behind ambiguous messaging |

### Task 1.3 - Enforce provider secret and transfer rules

**What:** Keep provider credentials server-side and prevent unauthorized protected-data transfer into the provider-backed assistant path.

| Item | Detail |
| --- | --- |
| **Modify** | Provider integration boundary, secret handling, and request filtering rules |
| **Spec** | Section 5 items 6-7 |
| **Tests (new)** | Client-secret exposure checks, protected-data transfer checks |

## Sprint 2 - Retention Workflows and Verification

> **Goal:** Make the policy enforceable over time rather than only at creation time.
> **Spec ref:** Section 4.2, Section 6
> **Prerequisite:** Sprint 1 complete

### Task 2.1 - Implement retention and deletion workflows

**What:** Add the explicit archival, deletion, or metadata-reduction paths required by the trust rules.

| Item | Detail |
| --- | --- |
| **Create** | Retention jobs and deletion/archive workflows for conversations, lead/intake records, and audio artifacts |
| **Spec** | Section 4.2 |
| **Verify** | Audio artifacts are not retained indefinitely by accident |

### Task 2.2 - Add compliance verification coverage

**What:** Add end-to-end verification that authorization, retention, and disclosure behaviors match the written rules.

| Item | Detail |
| --- | --- |
| **Tests (new)** | Retention policy checks, role-boundary checks, deployment bootstrap secret checks, provider disclosure and secret-handling checks |
| **Spec** | Section 6 |
| **Verify** | Cloneable deployments do not ship with reusable owner credentials or active shared secrets |