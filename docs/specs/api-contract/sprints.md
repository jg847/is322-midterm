# Implementation Plan - API Contract

> **Status:** Ready for implementation
> **Source:** `web/docs/specs/api-contract/spec.md` (v1.0)
> **Convention:** Each task is one implementation slice. Validate affected tests after each slice.

## Sprint Summary

| Sprint | Focus | Outcome |
| --- | --- | --- |
| 0 | Shared API baseline | Validation, success/error envelopes, and auth-aware route behavior are consistent |
| 1 | Auth and conversation routes | Core UI dependencies for bootstrap, auth, conversations, and chat are available |
| 2 | Conversion and owner routes | Lead, intake, follow-up, and owner summary routes exist behind stable contracts |
| 3 | Publishing and conformance | Publishing APIs and contract tests lock the documented server behavior |

## Dependency Graph

```text
Sprint 0 (shared API baseline)
  -> Sprint 1 (auth and conversation routes)
	  -> Sprint 2 (conversion and owner routes)
		  -> Sprint 3 (publishing and conformance)
```

Each sprint is independently deployable.

## Requirement -> Sprint Mapping

| Requirement Group | Sprint | Coverage |
| --- | --- | --- |
| Shared request, response, error, and auth rules | 0 | Section 4 |
| Auth, bootstrap, chat, and conversation endpoints | 1 | Sections 5.1-5.3 |
| Lead, intake, follow-up, and admin routes | 2 | Sections 5.4-5.7 |
| Publishing APIs and contract conformance | 3 | Sections 5.8-5.9 |

## Dependencies

1. Data/schema baseline
2. Setup/bootstrap contract
3. MCP tool registry baseline
4. UI contract for caller expectations

## Recommended Execution Order

### Sprint 0: Shared API Baseline

Goal: implement the reusable request/response/error conventions.

Work:

1. Implement the shared request validation pattern.
2. Implement the shared success/error response envelope.
3. Implement authentication and authorization middleware or equivalent guards.
4. Implement shared logging and trace identifiers if used.
5. Define response-source handling for tool-backed, provider-backed, and
	controlled fallback chat outcomes.
6. Keep route handlers thin by delegating business decisions to application
	use cases and presenter/mapper layers.

Exit criteria:

1. Every route can return contract-compliant success and error shapes.
2. Validation, forbidden, and unauthenticated states are consistent.
3. Route handlers do not duplicate business rules that belong in shared use
	cases.

### Sprint 1: Auth and Conversation Routes

Goal: implement the routes the core chat UI depends on.

Work:

1. Implement session lookup, sign in, sign out, and optional registration.
2. Implement first-owner bootstrap routes.
3. Implement conversation list, create, load, and append operations.
4. Implement the primary chat route with tool metadata support.
5. Add provider-backed chat response metadata and provider-unavailable
	behavior to the primary chat route.

Exit criteria:

1. The chat UI can authenticate, restore conversations, and submit messages.
2. Bootstrap can occur once for a fresh clone.

### Sprint 2: Conversion and Owner Routes

Goal: implement structured write paths beyond chat.

Work:

1. Implement lead qualification routes.
2. Implement booking-intake routes.
3. Implement follow-up routes.
4. Implement owner/admin summary routes.

Exit criteria:

1. Lead and intake flows are stored through stable APIs.
2. Owner/admin users can retrieve operational summaries.

### Sprint 3: Publishing and Conformance

Goal: implement protected publishing APIs and lock the contract with tests.

Work:

1. Implement publishing request and status routes.
2. Implement long-running job or polling behavior if needed.
3. Add API-contract conformance tests using the documented payloads.
4. Add chat-contract coverage for tool-backed, provider-backed, and fallback
	response shapes.

Exit criteria:

1. Publishing APIs are protected and contract-compliant.
2. Core server routes are covered by conformance tests.