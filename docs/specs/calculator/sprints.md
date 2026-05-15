# Implementation Plan - Calculator

> **Status:** Ready for implementation
> **Source:** `web/docs/specs/calculator/spec.md` (v1.0)
> **Convention:** Each task is one implementation slice. Validate affected tests after each slice.

## Sprint Summary

| Sprint | Focus | Outcome |
| --- | --- | --- |
| 0 | Arithmetic core | Deterministic arithmetic and validation exist as a dedicated calculator capability |
| 1 | Tool and chat integration | Obvious math requests route to the calculator tool and return readable responses |
| 2 | Hardening | Error handling, formatting, and non-math guardrails are tightened |

## Dependency Graph

```text
Sprint 0 (arithmetic core and validation)
  -> Sprint 1 (MCP-compatible tool and chat routing)
       -> Sprint 2 (formatting, validation hardening, regression coverage)
```

Each sprint is independently deployable.

```text
Sprint 2 -> Calculator is correct, readable, and well-guarded in chat
Sprint 1 -> Deterministic calculator works through tool-backed chat routing
Sprint 0 -> Arithmetic engine exists but is not yet fully surfaced
Current  -> Ad hoc or incomplete math handling
```

## Requirement -> Sprint Mapping

| Requirement Group | Sprint | Coverage |
| --- | --- | --- |
| Supported arithmetic and input detection baseline | 0-1 | Sections 3-4.1 |
| Tool execution and MCP compatibility | 1 | Sections 4.2-4.3 |
| Response format and error handling | 1-2 | Section 4.4, Section 5 |
| Test coverage and false-positive protection | 2 | Section 6 |

## Sprint 0 - Arithmetic Core

> **Goal:** Establish a deterministic calculator that never evaluates arbitrary code.
> **Spec ref:** Sections 2-5
> **Prerequisite:** MCP tool contract baseline available for later integration

### Task 0.1 - Implement normalized arithmetic operations

**What:** Support add, subtract, multiply, and divide with explicit numeric parsing and structured results.

| Item | Detail |
| --- | --- |
| **Create** | Calculator domain logic for supported operations and structured result payloads |
| **Spec** | Section 3, Section 4.2 |
| **Tests (new)** | Addition, subtraction, multiplication, division, division-by-zero |

### Task 0.2 - Add input validation

**What:** Reject unsupported operations and malformed numeric input safely.

| Item | Detail |
| --- | --- |
| **Create** | Validation layer for malformed or unsupported input |
| **Spec** | Section 4.2, Section 5 |
| **Verify** | No path evaluates user input as code or a general expression interpreter |

## Sprint 1 - Tool and Chat Integration

> **Goal:** Route obvious math requests through the dedicated calculator tool.
> **Spec ref:** Section 4.1, Section 4.3, Section 4.4
> **Prerequisite:** Sprint 0 complete

### Task 1.1 - Register calculator as a deterministic tool

**What:** Expose normalized calculator execution through an MCP-compatible tool contract.

| Item | Detail |
| --- | --- |
| **Create** | `calculate_expression` tool with normalized request and structured result/error schema |
| **Spec** | Section 4.3 |
| **Verify** | Tool output includes the parsed operation and result |

### Task 1.2 - Add chat routing and readable responses

**What:** Detect obvious math prompts and render calculator responses in readable form.

| Item | Detail |
| --- | --- |
| **Modify** | Chat intent detection and response formatting for calculator prompts |
| **Spec** | Section 4.1, Section 4.4 |
| **Tests (new)** | Symbol-based prompt, natural-language prompt, readable output formatting |

## Sprint 2 - Hardening and Regression Coverage

> **Goal:** Make the calculator safe against false positives and user confusion.
> **Spec ref:** Section 5, Section 6
> **Prerequisite:** Sprint 1 complete

### Task 2.1 - Improve non-math guardrails

**What:** Prevent the calculator route from triggering on non-math prompts that happen to contain numbers or keywords.

| Item | Detail |
| --- | --- |
| **Modify** | Intent detection heuristics and fallback behavior |
| **Spec** | Section 4.1, Section 6 items 4-5 |
| **Tests (new)** | Non-math prompt with numbers, unsupported operation prompt |

### Task 2.2 - Tighten error presentation

**What:** Return explicit validation failures in user-facing language without exposing internal details.

| Item | Detail |
| --- | --- |
| **Modify** | Error formatting for malformed and unsupported requests |
| **Spec** | Section 4.4, Section 5 |
| **Verify** | Invalid input produces a clear correction path instead of a misleading answer |