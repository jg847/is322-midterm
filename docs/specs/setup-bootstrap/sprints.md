# Implementation Plan - Setup and Bootstrap

> **Status:** Ready for implementation
> **Source:** `web/docs/specs/setup-bootstrap/spec.md` (v1.0)
> **Convention:** Each task is one implementation slice. Validate affected tests after each slice.

## Sprint Summary

| Sprint | Focus | Outcome |
| --- | --- | --- |
| 0 | Bootstrap state and config surface | Fresh clones can be identified as unbootstrapped and misconfigured |
| 1 | First owner creation | One-time owner bootstrap works safely |
| 2 | Verification and gating | Unsafe deployments are blocked before they operate publicly |

## Dependency Graph

```text
Sprint 0 (bootstrap state and config surface)
	-> Sprint 1 (first owner creation)
			 -> Sprint 2 (verification and gating)
```

Each sprint is independently deployable.

## Requirement -> Sprint Mapping

| Requirement Group | Sprint | Coverage |
| --- | --- | --- |
| First-run detection and required configuration | 0 | Sections 3-4.3 |
| One-time owner bootstrap | 1 | Section 4.2 |
| Verification, gating, and deployment-scoped publish targets | 2 | Sections 4.5, 5, 6 |

## Dependencies

1. Deployment environment strategy
2. Auth/session approach
3. Owner bootstrap record
4. Trust/compliance rules for secrets and starter content

## Recommended Execution Order

### Sprint 0: Bootstrap State and Config Surface

Goal: define how a fresh clone declares itself unbootstrapped.

Work:

1. Define required environment variables and config domains.
2. Define how the app detects unbootstrapped state.
3. Define starter values that must be replaced before launch.
4. Define Anthropic provider configuration requirements and the explicit
	disabled-state contract for deployments that do not enable provider-backed
	chat.

Exit criteria:

1. A fresh clone can be identified as unbootstrapped.
2. Required replacement configuration is explicit.

### Sprint 1: First Owner Creation

Goal: implement one-time owner bootstrap.

Work:

1. Implement the first-owner creation flow.
2. Persist owner bootstrap completion state.
3. Block repeated bootstrap after success.

Exit criteria:

1. A fresh clone can create its first owner/admin once.
2. Repeated bootstrap attempts fail safely.

### Sprint 2: Verification and Gating

Goal: keep unsafe deployments from going live.

Work:

1. Implement setup verification checks.
2. Gate owner-only and public launch flows where setup is incomplete.
3. Verify deployment-specific publishing targets.
4. Verify provider-backed chat is configured intentionally or explicitly
	disabled before launch.

Exit criteria:

1. A misconfigured clone is visibly blocked from unsafe operation.
2. Publishing targets and public content are deployment-scoped.