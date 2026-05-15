# Implementation Plan - Auth and Conversations

> **Status:** Ready for implementation
> **Source:** `web/docs/specs/auth-conversations/spec.md` (v1.0)
> **Convention:** Each task is one implementation slice. Validate affected tests after each slice.

## Sprint Summary

| Sprint | Focus | Outcome |
| --- | --- | --- |
| 0 | Auth and session baseline | The application can identify the current user safely |
| 1 | Conversation persistence | Saved conversations survive refreshes and later visits |
| 2 | Sidebar integration | Signed-in users can revisit and continue prior chats |
| 3 | Migration and hardening | Cross-user protection and optional lifecycle behavior are complete |

## Dependency Graph

```text
Sprint 0 (auth and session baseline)
  -> Sprint 1 (conversation persistence)
     -> Sprint 2 (sidebar integration)
        -> Sprint 3 (migration and hardening)
```

Each sprint is independently deployable.

## Requirement -> Sprint Mapping

| Requirement Group | Sprint | Coverage |
| --- | --- | --- |
| Login, session recognition, and route guards | 0 | Sections 3-4.1 |
| Conversation creation, persistence, and restore behavior | 1 | Sections 3-4.2 |
| Sidebar listing and revisit flow | 2 | Section 4.3 |
| Migration options and cross-user protection | 3 | Sections 5-6 |

## Dependencies

1. Data/schema user, session, conversation, and message entities
2. API auth and conversation routes
3. MCP conversation tools
4. UI sidebar and protected-state patterns

## Recommended Execution Order

### Sprint 0: Auth and Session Baseline

Goal: establish authenticated identity and session recognition.

Work:

1. Implement sign-in and sign-out behavior.
2. Implement current-session lookup.
3. Implement auth-required route or action guards.
4. Define auth/session and conversation use cases behind ports so delivery
   layers do not own persistence or provider rules.

Exit criteria:

1. The application can reliably identify the current user.

### Sprint 1: Conversation Persistence

Goal: store user conversations in a restorable form.

Work:

1. Implement conversation creation and append behavior.
2. Implement message persistence.
3. Implement user-scoped conversation loading.
4. Reuse the same conversation application services from API handlers, MCP
   tools, and sidebar actions.

Exit criteria:

1. Conversations survive refreshes and later visits.
2. Conversation logic is not duplicated across chat, API, and tool entry
   points.

### Sprint 2: Sidebar Integration

Goal: make saved history accessible through the chat layout.

Work:

1. Implement conversation summary listing.
2. Implement active conversation restoration.
3. Implement new-conversation behavior.

Exit criteria:

1. Signed-in users can revisit and continue older chats.

### Sprint 3: Migration and Hardening

Goal: finish optional but important lifecycle behavior.

Work:

1. Implement archive/delete or rename if needed.
2. Implement anonymous-to-authenticated migration if supported.
3. Add authorization tests for cross-user access prevention.

Exit criteria:

1. Auth and conversation flows are safe and complete enough for broader feature
   rollout.