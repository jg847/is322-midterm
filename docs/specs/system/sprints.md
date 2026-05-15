# Implementation Plan - System

> **Status:** Ready for implementation
> **Source:** `web/docs/specs/system/spec.md` (v1.0)
> **Convention:** This is the master sequencing document. Feature plans should align to it unless an intentional exception is approved.

## Sprint Summary

| Sprint | Focus | Outcome |
| --- | --- | --- |
| 0 | Project foundation | Shared setup, schema, API, and tool baselines exist |
| 1 | Authenticated chat foundation | Login, sessions, saved conversations, and core chat are usable |
| 2 | Public utility and content layer | Public utility and authored-content features work through deterministic tools |
| 3 | Conversion workflows | Lead, intake, and follow-up flows create structured business records |
| 4 | Owner operations and publishing | Owner/admin dashboard and publishing workflows are operational |
| 5 | Hardening and compliance | The product is safe, testable, and clone-ready |

## Dependency Graph

```text
Sprint 0 (project foundation)
  -> Sprint 1 (authenticated chat foundation)
     -> Sprint 2 (public utility and content layer)
        -> Sprint 3 (conversion workflows)
           -> Sprint 4 (owner operations and publishing)
              -> Sprint 5 (hardening and compliance)
```

Each sprint is independently deployable, with later sprints layering more capability on top of an already working product.

## Requirement -> Sprint Mapping

| Requirement Group | Sprint | Coverage |
| --- | --- | --- |
| Bootstrap, cloneability, and shared platform setup | 0 | Setup/bootstrap, environment, deployment assumptions |
| Auth, conversations, and protected chat behavior | 1 | Login, session recognition, persistence, sidebar-ready chat, provider-backed general chat routing |
| Public utility and authored-content features | 2 | Calculator, date/time, about/services, business fit, case studies, pricing, ROI |
| Lead, intake, and follow-up workflows | 3 | Qualification, booking intake, follow-up, owner visibility |
| Owner/admin operations and publishing | 4 | Dashboard, publishing jobs, desktop workflow integration |
| Trust, compliance, conformance, and QA | 5 | Retention, protected-data handling, contract tests, accessibility QA |

## Dependencies

This plan coordinates all other sprint plans. It should be treated as the
master implementation sequence.

Primary dependency groups:

1. Setup and bootstrap
2. Data/schema
3. API contract
4. MCP tool contract
5. UI contract
6. Auth and conversations
7. Public business-content features
8. Conversion and owner workflows

## Clean Architecture Rule

All sprint slices should follow a Clean Architecture interpretation of Uncle
Bob Martin's boundary rules:

1. Core domain entities and use cases must not depend on Next.js, React,
   Anthropic SDKs, MCP SDKs, database clients, or delivery-framework details.
2. Route handlers, MCP tools, and UI actions should act as interface adapters
   that translate external requests into application use-case calls.
3. Infrastructure concerns such as persistence, auth providers, Anthropic
   clients, publish transports, and clocks should be implemented behind ports
   owned by the application layer.
4. Shared validation, authorization rules, and business calculations should be
   implemented once and reused across API routes, tools, background jobs, and
   UI-triggered actions to keep the codebase DRY.
5. Presentation formatting should be separated from domain decision-making so
   UI changes do not force business-rule rewrites.

---

## Recommended Execution Order

### Sprint 0: Project Foundation

Goal: establish the contracts and infrastructure decisions that every other
feature depends on.

Work:

1. Finalize environment and deployment assumptions.
2. Finalize the setup/bootstrap path.
3. Implement the shared data/schema primitives and validation layer.
4. Implement the API error/request/response baseline.
5. Implement the MCP tool registration pattern and tool invocation baseline.
6. Define the approved provider-backed chat configuration and fallback behavior.
7. Define application-layer ports and use-case boundaries for auth,
   conversations, tools, provider-backed chat, publishing, and persistence.

Exit criteria:

1. First-run setup is defined in code.
2. Shared data entities exist in implementation form.
3. API and tool layers share a stable baseline contract.
4. The dependency direction between domain, application, adapters, and
   infrastructure is explicit.

### Sprint 1: Authenticated Chat Foundation

Goal: make the chat product usable with login and saved conversations.

Work:

1. Implement auth, session recognition, and protected-route handling.
2. Implement conversation persistence.
3. Implement sidebar-ready conversation list/load behavior.
4. Wire the chat route to deterministic tool execution where applicable.
5. Wire open-ended chat requests to the approved Anthropic-backed assistant path.

Exit criteria:

1. A user can sign in and retain chat history.
2. The chat route can create, continue, and restore conversations.

### Sprint 2: Public Utility and Content Layer

Goal: implement the highest-value public-facing deterministic and content
retrieval features.

Work:

1. Implement calculator and date-time tools.
2. Implement about/services retrieval.
3. Implement business-fit guidance.
4. Implement case-study, pricing, and ROI retrieval/estimation behavior.

Exit criteria:

1. Public visitors can use the chat for core utility and service-discovery
   behavior.
2. Deterministic and authored-content requests are tool-backed.

### Sprint 3: Conversion Workflows

Goal: turn useful conversations into structured lead and intake flows.

Work:

1. Implement lead qualification.
2. Implement booking intake.
3. Implement follow-up record creation and owner-facing states.
4. Connect these flows to admin visibility.

Exit criteria:

1. Chat can move from discovery to structured conversion.
2. Owner workflows can see the resulting records.

### Sprint 4: Owner Operations and Publishing

Goal: implement the owner/admin management and publishing layer.

Work:

1. Implement admin dashboard retrieval and UI.
2. Implement publishing-job creation, validation, and status tracking.
3. Connect the desktop publisher workflow to the website content pipeline.

Exit criteria:

1. Owner/admin users can manage operational state.
2. Publishing flows are traceable and protected.

### Sprint 5: Hardening and Compliance

Goal: make the product safe, testable, and clone-ready.

Work:

1. Implement retention and protected-data handling.
2. Add API/tool conformance tests.
3. Add setup/bootstrap verification tests.
4. Add provider disclosure, provider-secret handling, and provider-fallback verification.
5. Add accessibility and responsive QA.

Exit criteria:

1. The product is safe to clone, configure, and deploy.
2. The major contract layers have meaningful automated coverage.

## Implementation Rule

Feature-level sprint plans should not violate this top-level ordering unless a
specific implementation shortcut is intentionally approved.