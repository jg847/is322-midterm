# Implementation Plan - MCP Tool Contract

> **Status:** Ready for implementation
> **Source:** `web/docs/specs/mcp-tool-contract/spec.md` (v1.0)
> **Convention:** Each task is one implementation slice. Validate affected tests after each slice.

## Sprint Summary

| Sprint | Focus | Outcome |
| --- | --- | --- |
| 0 | Tool framework baseline | Registration, validation, authorization, and error mapping are standardized |
| 1 | Utility and retrieval tools | Public-safe deterministic tools are implemented first |
| 2 | Account and conversion tools | Authenticated and workflow tools are available with authorization enforcement |
| 3 | Owner/admin and conformance | Protected operational tools and contract tests complete the tool layer |

## Dependency Graph

```text
Sprint 0 (tool framework baseline)
  -> Sprint 1 (utility and retrieval tools)
	  -> Sprint 2 (account and conversion tools)
		  -> Sprint 3 (owner/admin and conformance)
```

Each sprint is independently deployable.

## Requirement -> Sprint Mapping

| Requirement Group | Sprint | Coverage |
| --- | --- | --- |
| Shared metadata, validation, authorization, and error rules | 0 | Sections 4-8 |
| Public-safe deterministic tool families | 1 | Sections 9.1, 9.2, 9.5 |
| Authenticated and conversion-oriented tool families | 2 | Sections 9.3-9.5 |
| Owner/admin tool families and conformance testing | 3 | Sections 9.6-9.8 |

## Dependencies

1. Data/schema baseline
2. API contract baseline
3. Auth/session context handling
4. Logging/audit strategy

## Recommended Execution Order

### Sprint 0: Tool Framework Baseline

Goal: implement the shared tool registration and execution model.

Work:

1. Implement tool metadata shape.
2. Implement input and output validation pattern.
3. Implement authorization classification checks.
4. Implement shared tool error mapping.
5. Ensure tool handlers call shared application use cases or ports instead of
	duplicating route logic or direct infrastructure code.

Exit criteria:

1. Tool registration is standardized.
2. Public, authenticated, and owner/admin tool access is enforced.
3. Tool adapters stay thin and reuse shared business logic.

### Sprint 1: Utility and Retrieval Tools

Goal: implement the simplest public-safe and content-retrieval tools first.

Work:

1. Implement calculator and date-time tools.
2. Implement about/services retrieval tools.
3. Implement case-study and pricing retrieval tools.

Exit criteria:

1. Core public tool families are stable and deterministic.

### Sprint 2: Account and Conversion Tools

Goal: implement authenticated and conversion-oriented tools.

Work:

1. Implement conversation tools.
2. Implement business-fit tools.
3. Implement lead qualification, booking, and follow-up tools.
4. Implement ROI estimator tools.

Exit criteria:

1. Authenticated and conversion flows are tool-backed and authorization-safe.

### Sprint 3: Owner/Admin and Conformance

Goal: implement protected operational tools and test alignment.

Work:

1. Implement admin summary tools.
2. Implement owner-only publishing tools.
3. Add MCP tool conformance tests based on the documented examples.

Exit criteria:

1. Owner-only tool families are protected.
2. Tool contracts are covered by repeatable tests.