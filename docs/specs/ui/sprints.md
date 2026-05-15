# Implementation Plan - UI

> **Status:** Ready for implementation
> **Source:** `web/docs/specs/ui/spec.md` (v1.0)
> **Convention:** Each task is one implementation slice. Validate affected tests after each slice.

## Sprint Summary

| Sprint | Focus | Outcome |
| --- | --- | --- |
| 0 | Shared visual foundation | Layout primitives and reusable states are consistent |
| 1 | Chat and sidebar experience | The core interaction surface works on desktop and mobile |
| 2 | Authenticated and owner views | Protected surfaces are visually and behaviorally coherent |
| 3 | Accessibility and responsive QA | The interface is hardened for real usage |

## Dependency Graph

```text
Sprint 0 (shared visual foundation)
  -> Sprint 1 (chat and sidebar experience)
	  -> Sprint 2 (authenticated and owner views)
		  -> Sprint 3 (accessibility and responsive QA)
```

Each sprint is independently deployable.

## Requirement -> Sprint Mapping

| Requirement Group | Sprint | Coverage |
| --- | --- | --- |
| Shared layout primitives and cross-state visuals | 0 | Shared visual foundation |
| Chat timeline, composer, sidebar, and mobile behavior | 1 | Primary chat interaction surface |
| Authenticated, protected, and owner/admin views | 2 | Protected UI states and operational surfaces |
| Accessibility and responsive hardening | 3 | Keyboard, status, and layout QA |

## Dependencies

1. System shell decisions
2. API contract for caller behavior
3. Auth and conversations for sidebar behavior
4. Admin and publishing status contracts

## Recommended Execution Order

### Sprint 0: Shared Visual Foundation

Goal: implement the layout primitives and reusable design rules.

Work:

1. Define design tokens and base layout primitives.
2. Implement the homepage shell and section containers.
3. Implement reusable loading, error, empty, and alert states.
4. Separate presentation components from stateful orchestration so visual
	changes do not rewrite business logic.

Exit criteria:

1. Public and authenticated pages can share a consistent visual system.

### Sprint 1: Chat and Sidebar Experience

Goal: implement the primary user-facing interaction surface.

Work:

1. Implement chat timeline and composer states.
2. Implement starter prompts and tool-result display patterns.
3. Implement signed-in left sidebar behavior and mobile drawer behavior.
4. Consume presenter/view-model outputs from shared application flows instead
	of embedding business rules directly in UI components.

Exit criteria:

1. Chat and saved history flows are usable on desktop and mobile.

### Sprint 2: Authenticated and Owner Views

Goal: implement protected UI states and owner operations.

Work:

1. Implement sign-in, sign-out, and auth-required states.
2. Implement owner/admin visual treatment.
3. Implement dashboard and publishing status presentation.

Exit criteria:

1. Protected routes and owner/admin surfaces behave consistently.

### Sprint 3: Accessibility and Responsive QA

Goal: harden the interface for real usage.

Work:

1. Verify keyboard navigation.
2. Verify status communication beyond color.
3. Verify narrow/mobile layouts and long-chat readability.

Exit criteria:

1. The UI contract is satisfied across target layouts and states.