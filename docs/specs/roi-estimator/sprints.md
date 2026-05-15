# Implementation Plan - ROI Estimator

> **Status:** Ready for implementation
> **Source:** `web/docs/specs/roi-estimator/spec.md` (v1.0)
> **Convention:** Each task is one implementation slice. Validate affected tests after each slice.

## Sprint Summary

| Sprint | Focus | Outcome |
| --- | --- | --- |
| 0 | Estimator definitions | Supported estimators, inputs, and formulas are explicit and reviewable |
| 1 | Deterministic execution | Estimators run through validated tools with structured results |
| 2 | Conversational guidance | The chat can gather missing inputs and explain estimate outputs safely |

## Dependency Graph

```text
Sprint 0 (estimator catalog and formulas)
  -> Sprint 1 (validation and tool execution)
       -> Sprint 2 (chat prompting and result explanation)
```

Each sprint is independently deployable.

```text
Sprint 2 -> Business estimates are usable inside chat with clear caveats
Sprint 1 -> Estimator tools validate input and return structured results
Sprint 0 -> Supported estimators are defined but not yet interactive
Current  -> Value conversations rely on vague prose instead of deterministic estimates
```

## Requirement -> Sprint Mapping

| Requirement Group | Sprint | Coverage |
| --- | --- | --- |
| Estimator catalog and formulas | 0 | Section 3 |
| Tool validation and execution | 1 | Section 4.1, Section 4.2 |
| Result explanation and safeguards | 2 | Sections 4.1, 5, 6 |

## Sprint 0 - Estimator Catalog and Formula Baseline

> **Goal:** Define exactly which estimators exist and how they compute results.
> **Spec ref:** Sections 2-3
> **Prerequisite:** Pricing and about-services content baselines available for contextual language

### Task 0.1 - Define supported estimator types

**What:** Lock the initial estimator set and document the required inputs for each one.

| Item | Detail |
| --- | --- |
| **Create** | Estimator catalog for training impact, strategy value, development effort, and cost-of-delay style calculations |
| **Spec** | Section 3 |
| **Verify** | Each estimator declares required inputs, validation rules, and interpretation guidance |

### Task 0.2 - Encode formulas explicitly

**What:** Represent the estimator formulas and defaults in a deterministic, reviewable form.

| Item | Detail |
| --- | --- |
| **Create** | Formula definitions and assumptions for supported estimators |
| **Spec** | Section 3, Section 5 |
| **Verify** | No hidden arbitrary formula path exists |

## Sprint 1 - Validated Tool Execution

> **Goal:** Run estimator calculations through deterministic tools and structured outputs.
> **Spec ref:** Section 4.1, Section 4.2
> **Prerequisite:** Sprint 0 complete, MCP tool contract baseline complete

### Task 1.1 - Implement estimator validation and execution

**What:** Add the runtime operations that validate inputs and execute the supported formulas.

| Item | Detail |
| --- | --- |
| **Create** | Estimator execution service with structured result payloads |
| **Spec** | Section 4.1 items 1-3, Section 4.2 |
| **Tests (new)** | Known-input expected values, invalid-input rejection |

### Task 1.2 - Register MCP-compatible estimator tools

**What:** Expose the supported estimator set through stable tool contracts.

| Item | Detail |
| --- | --- |
| **Create** | Estimator tool registration and result schemas |
| **Spec** | Section 4.2 |
| **Verify** | Results remain structured and labeled as estimates |

## Sprint 2 - Chat Prompting and Result Explanation

> **Goal:** Gather the missing numbers conversationally and explain the estimate responsibly.
> **Spec ref:** Section 4.1 item 4, Sections 5-6
> **Prerequisite:** Sprint 1 complete, chat routing baseline complete

### Task 2.1 - Add missing-input prompts

**What:** When a visitor asks for an estimate without enough information, request only the missing numeric fields.

| Item | Detail |
| --- | --- |
| **Modify** | Chat prompting flow for estimator inputs |
| **Spec** | Section 4.1 |
| **Tests (new)** | Missing-input prompt, multi-turn completion, estimator selection routing |

### Task 2.2 - Explain outputs with caveats

**What:** Return business-friendly results that are clearly directional estimates rather than guarantees.

| Item | Detail |
| --- | --- |
| **Modify** | Result explanation and caveat formatting |
| **Spec** | Sections 5-6 |
| **Verify** | Responses never present estimator output as a guaranteed business outcome |