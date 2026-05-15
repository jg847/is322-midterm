# ROI Estimator Feature Spec

> **Status:** Draft v1.0
> **Date:** 2026-03-12
> **Scope:** Deterministic business calculators that help a visitor estimate
> value, effort, or likely impact related to your services.

---

## 1. Problem Statement

Business visitors often understand the service in principle but still need help
thinking through value. A deterministic estimator gives the chatbot stronger
decision-support value than a generic persuasive answer.

---

## 2. Design Goals

1. **Deterministic output** — calculations must come from explicit formulas or
   rule-based estimators.
2. **Business usefulness** — estimates should help a visitor reason about ROI,
   effort, timeline, or opportunity cost.
3. **Transparent limits** — the chatbot must make clear that outputs are
   estimates, not guarantees.
4. **Tool-first implementation** — estimator behavior should be implemented via
   MCP-compatible tools.

---

## 3. Feature Definition

The ROI estimator feature must support calculators such as:

1. Training impact estimator.
2. Strategy engagement value estimator.
3. Development support effort or timeline estimator.
4. Cost-of-delay or opportunity-cost style estimator.

Each estimator must define:

1. Required inputs.
2. Validation rules.
3. Calculation logic.
4. Output interpretation guidance.

---

## 4. Functional Requirements

### 4.1 Estimator Flow

The chatbot must be able to:

1. Ask for the missing numeric inputs needed for an estimate.
2. Run the estimator tool.
3. Return the result in business-friendly language.
4. Explain that the result is a directional estimate when appropriate.

### 4.2 MCP Tool Requirements

Estimator operations should use MCP-compatible tools where practical.

Required tool capabilities include:

1. Validate estimator inputs.
2. Execute estimator formulas.
3. Return structured result payloads.

Structured result payloads should include at least:

1. `estimatorType`
2. `inputs`
3. `resultValue`
4. `resultUnit`
5. `precision` if rounding is applied
6. `currencyCode` when the result is monetary
7. `summary`
8. `caveat`

Result units must be explicit, such as currency, percentage, hours, days, or
points, so callers never have to infer what a number means.

---

## 5. Security and Data Integrity

1. Estimators must not use hidden arbitrary formulas.
2. Missing or invalid inputs must produce explicit validation errors.
3. The chatbot must not present estimator outputs as guaranteed business
   outcomes.

---

## 6. Testing Strategy

Required test coverage:

1. Estimators return expected values for known inputs.
2. Invalid inputs are rejected cleanly.
3. The chatbot can gather inputs and run the correct estimator tool.
4. Results are labeled as estimates rather than guarantees.

---

## 7. Sprint Plan

| Sprint | Goal |
|--------|------|
| 0 | Define supported estimator types and their formulas |
| 1 | Implement estimator tools and validation |
| 2 | Integrate estimator prompting and result explanation into chat |

---

## 8. Future Considerations

Deferred items:

1. Visual charts for estimate outputs.
2. Saved estimator scenarios.
3. Comparison estimators across multiple service options.
4. Organization-specific estimator templates.