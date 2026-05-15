# MCP Tool Contract Feature Spec

> **Status:** Draft v1.0
> **Date:** 2026-03-12
> **Scope:** The shared contract for MCP-compatible tools used by chat,
> account-aware operations, admin retrieval, deterministic business logic, and
> owner-only publishing workflows.

---

## 1. Problem Statement

Many feature specs already say they should use MCP-compatible tools where
practical, but the product does not yet define one shared contract for how
those tools must behave.

Without an MCP tool contract spec, the product risks:

1. Tool families using inconsistent input and output shapes.
2. API routes and MCP tools drifting apart in validation behavior.
3. UI surfaces receiving tool results that are hard to render consistently.
4. Authorization-sensitive tools exposing behavior that should be restricted.

The product therefore needs a shared MCP tool contract that defines:

1. Which tool families exist.
2. What every tool must declare.
3. How tool invocation, validation, errors, and authorization work.
4. How tool results align with the API, UI, and data/schema contracts.

---

## 2. Design Goals

1. **Deterministic structure** — tool interfaces must be explicit enough that
   callers can rely on stable inputs and outputs.
2. **Cross-surface consistency** — the same tool logic should behave the same
   whether it is called from chat routing, an API handler, or an MCP server.
3. **Safe authorization** — account-aware and owner-only tools must enforce the
   same access rules as the rest of the system.
4. **Traceable results** — tool outputs should be easy to log, audit, persist,
   and render.
5. **Composable growth** — new tool families should fit into the same contract
   without inventing a new pattern each time.

---

## 3. Contract Scope

This spec defines the shared contract for tool families including:

1. Calculator tools.
2. Date and time tools.
3. About-and-services retrieval tools.
4. Business-fit recommendation tools.
5. Conversation and account-aware tools.
6. Lead qualification and booking-intake tools.
7. Case-study retrieval tools.
8. ROI and estimator tools.
9. Pricing and packaging tools.
10. Follow-up and notification-state tools.
11. Admin and reporting tools.
12. Owner-only publishing or ingestion tools.

This spec applies whether the tool is exposed through a local registry, an MCP
server, or both.

Tool-family ownership should remain traceable to the feature specs:

| Tool Family | Owning Feature Spec | Primary Section |
| --- | --- | --- |
| Calculator tools | `calculator/spec.md` | 4.3 |
| Date and time tools | `date-time/spec.md` | 4.2 |
| About and services tools | `about-services/spec.md` | 4.3 |
| Business-fit tools | `business-fit-assistant/spec.md` | 4.3 |
| Conversation tools | `auth-conversations/spec.md` | 4.4 |
| Lead qualification tools | `lead-qualification/spec.md` | 4.2 |
| Booking-intake tools | `booking-intake/spec.md` | 4.2 |
| Follow-up tools | `contact-followup/spec.md` | 4.2 |
| Case-study tools | `case-studies/spec.md` | 4.2 |
| Pricing tools | `pricing-and-packaging/spec.md` | 4.2 |
| ROI estimator tools | `roi-estimator/spec.md` | 4.2 |
| Admin tools | `admin-dashboard/spec.md` | 4.2 |
| Publishing tools | `desktop-publisher/spec.md` | 4.6 |

---

## 4. Shared Tool Definition Rules

Every tool must define at least:

1. A stable `name`.
2. A human-readable `description`.
3. An explicit input schema.
4. An explicit output schema.
5. Validation behavior.
6. Error behavior.
7. Authorization classification.

Tool names should be stable and descriptive enough that chat routing, API
handlers, and tests can refer to them without ambiguity.

---

## 5. Authorization Classification

Each tool must be classified as one of:

1. Public-safe.
2. Authenticated-user only.
3. Owner/admin only.

Minimum expectations:

1. Calculator and general date/time tools may be public-safe.
2. Conversation-history tools must be authenticated-user only.
3. Lead, booking, and follow-up tools must enforce the appropriate user or
   owner boundary for the data they access.
4. Admin and publishing tools must be owner/admin only.

Where a deployment supports `trusted_admin`, the owning feature spec must say
explicitly whether that delegated role is allowed to invoke an owner/admin tool
family or whether `owner_admin` remains mandatory.

Tool execution must not bypass the same authorization rules enforced by API
routes or UI flows.

---

## 6. Input Contract Requirements

Each tool input contract must:

1. Define required fields.
2. Define optional fields.
3. Reject malformed or ambiguous arguments.
4. Support stable field names across tool, API, and persistence layers where
   practical.

Input validation must occur before side effects.

If a tool acts on protected records, its input must include enough identifying
context to enforce scoping safely, such as a user-bound conversation identifier
or owner-scoped publish target.

---

## 7. Output Contract Requirements

Each tool output contract must:

1. Return a stable result shape.
2. Distinguish successful results from error conditions.
3. Return deterministic values in explicit fields rather than burying them only
   in prose.
4. Include record identifiers or status fields when the tool creates or mutates
   data.

Tool outputs should be suitable for:

1. Direct API wrapping.
2. Chat result formatting.
3. Logging and auditing.
4. Persistence if tool activity is stored.

---

## 8. Error Contract Requirements

Tool errors must be explicit and predictable.

The tool contract must support at least:

1. Validation errors for bad input.
2. Authorization errors for forbidden access.
3. Not-found errors for missing records or content.
4. Conflict errors for invalid state transitions.
5. Execution errors for controlled internal failures.

Error results should include at least:

1. A machine-readable error code.
2. A user-safe message.
3. Optional detail fields when needed for debugging or UI display.

---

## 9. Tool Family Requirements

### 9.1 Calculator and Date-Time Tools

These tools must:

1. Accept explicit numeric or timezone-related inputs.
2. Return deterministic computed values.
3. Reject malformed expressions or invalid timezone inputs safely.

### 9.2 About, Services, and Business-Fit Tools

These tools must:

1. Read from structured business content rather than inventing facts.
2. Return explicit service, positioning, expertise, or recommendation fields.
3. Preserve traceability to the structured source of truth.

### 9.3 Conversation and Account-Aware Tools

These tools must:

1. Create, list, load, or update conversations.
2. Enforce authenticated-user scoping.
3. Return identifiers and status fields needed by the sidebar and chat UI.

### 9.4 Lead, Booking, and Follow-Up Tools

These tools must:

1. Create or update qualification, intake, and follow-up records.
2. Validate contact and business-context fields.
3. Return structured state summaries that admin workflows can use.

### 9.5 Case Study, Pricing, and ROI Tools

These tools must:

1. Return structured proof, package, or estimate data.
2. Distinguish factual retrieval from computed estimation.
3. Expose deterministic output fields for UI rendering.

### 9.6 Admin and Reporting Tools

These tools must:

1. Be owner/admin only.
2. Return deployment-scoped summaries, counts, or queues.
3. Avoid exposing protected data outside the authorized boundary.

### 9.7 Publishing and Ingestion Tools

These tools must:

1. Be owner/admin only.
2. Accept structured content or publish-job inputs.
3. Validate payloads before write operations.
4. Distinguish content status from publishing-job status.
5. Return explicit content status values such as draft, validated, published,
   or failed.
6. Return explicit publishing-job status values such as queued, processing,
   succeeded, or failed.

### 9.8 Concrete Tool Examples

The examples below are illustrative contract examples. Implementations may add
fields, but they must preserve the same core meaning, authorization boundary,
and deterministic result structure.

#### Example: Public Calculator Tool

Tool metadata:

```json
{
   "name": "calculator_basic",
   "description": "Evaluate a supported arithmetic operation.",
   "authorization": "public"
}
```

Example input:

```json
{
   "expression": "27 * 13"
}
```

Example success result:

```json
{
   "operation": "27 * 13",
   "normalizedOperation": "27 × 13",
   "result": 351,
   "status": "succeeded"
}
```

#### Example: Public Date-Time Tool

Tool metadata:

```json
{
   "name": "current_date_time",
   "description": "Return the current date and time, optionally for a validated timezone.",
   "authorization": "public"
}
```

Example input:

```json
{
   "timezone": "UTC"
}
```

Example success result:

```json
{
   "timezone": "UTC",
   "isoDateTime": "2026-03-12T14:32:11Z",
   "displayValue": "2026-03-12 14:32:11 UTC",
   "status": "succeeded"
}
```

#### Example: Authenticated Conversation List Tool

Tool metadata:

```json
{
   "name": "conversation_list",
   "description": "List saved conversations for the authenticated user.",
   "authorization": "authenticated_user"
}
```

Example input:

```json
{
   "userId": "user_001"
}
```

Example success result:

```json
{
   "conversations": [
      {
         "conversationId": "conv_123",
         "title": "Training options for product teams",
         "status": "active",
         "updatedAt": "2026-03-12T14:10:00Z"
      }
   ],
   "status": "succeeded"
}
```

#### Example: Lead Qualification Tool

Tool metadata:

```json
{
   "name": "lead_qualification_upsert",
   "description": "Create or update a structured lead qualification record.",
   "authorization": "authenticated_user"
}
```

Example input:

```json
{
   "conversationId": "conv_123",
   "organizationContext": "20-person SaaS company",
   "problemStatement": "The team struggles with prioritization and product discovery.",
   "desiredOutcome": "A better roadmap process and stronger team alignment.",
   "serviceCategory": "training",
   "urgency": "this_quarter"
}
```

Example success result:

```json
{
   "leadId": "lead_001",
   "status": "qualified",
   "serviceCategory": "training",
   "urgency": "this_quarter",
   "summary": "Qualified lead for training support focused on prioritization and product discovery."
}
```

#### Example: Owner/Admin Dashboard Summary Tool

Tool metadata:

```json
{
   "name": "admin_dashboard_summary",
   "description": "Return deployment-scoped operational summary data for the owner/admin dashboard.",
   "authorization": "owner_admin"
}
```

Example input:

```json
{
   "includeConversationMetrics": true
}
```

Example success result:

```json
{
   "newLeads": 3,
   "openIntakes": 2,
   "followUpAwaitingResponse": 4,
   "recentPublishJobs": 1,
   "status": "succeeded"
}
```

#### Example: Owner/Admin Publishing Tool

Tool metadata:

```json
{
   "name": "content_publish_request",
   "description": "Validate a structured content payload and create a publishing job.",
   "authorization": "owner_admin"
}
```

Example input:

```json
{
   "contentType": "service",
   "sourceType": "desktop_recording",
   "sourceReference": "recording_2026_03_12_001",
   "contentPayload": {
      "title": "Product Strategy Workshop",
      "summary": "A guided workshop package for product teams that need clearer prioritization."
   }
}
```

Example success result:

```json
{
   "publishJobId": "publish_001",
   "publishJobStatus": "queued",
   "contentStatus": "validated",
   "status": "succeeded"
}
```

#### Example: Validation Error Result

```json
{
   "status": "failed",
   "error": {
      "code": "validation_error",
      "message": "One or more fields are invalid.",
      "details": {
         "timezone": "Unsupported timezone value."
      }
   }
}
```

#### Example: Authorization Error Result

```json
{
   "status": "failed",
   "error": {
      "code": "forbidden",
      "message": "You do not have permission to invoke this tool."
   }
}
```

---

## 10. API Alignment

The MCP tool contract must align with the API contract.

That means:

1. Tool validation rules must not conflict with API validation rules.
2. API handlers may wrap tool outputs, but must not distort the underlying
   deterministic result.
3. If an API operation is implemented through a tool, the tool contract should
   be the canonical source for the underlying input and output semantics.

---

## 11. Data Alignment

Tools that read or write data must align with the shared data/schema contract.

At minimum, data-mutating tools must document which records they affect,
including relevant combinations of:

1. `User`
2. `Session Record` when a tool depends on authenticated session context
3. `Role Assignment`
4. `Owner Bootstrap Record` when a tool participates in setup flows
5. `Conversation`
6. `Message`
7. `Lead Qualification Record`
8. `Booking Intake Record`
9. `Follow-Up Record`
10. `Business Content Record`
11. `Publishing Job Record`
12. `Audit Event Record`

If tool activity is persisted, stored tool metadata should preserve the tool
name, input, output, and status consistently.

---

## 12. UI Alignment

The UI must be able to present tool results consistently.

Tool contracts should therefore provide enough structure for the UI to:

1. Distinguish plain assistant text from tool-backed results.
2. Render validation or authorization failures safely.
3. Display status summaries for account, admin, and publishing workflows.
4. Show deterministic values without relying on free-form interpretation.

---

## 13. Auditability and Observability

The system should be able to trace important tool activity.

For relevant tools, the contract should support recording:

1. The tool name.
2. Invocation time.
3. Invoking actor or session context where permitted.
4. Result status.
5. Linked record identifiers.

Sensitive inputs or outputs must still follow the trust-and-compliance rules.

---

## 14. Testing Strategy

Required test coverage:

1. Each tool validates required input fields correctly.
2. Deterministic tools return contract-compliant outputs.
3. Authorization-sensitive tools reject unauthorized access.
4. Tool errors return stable error codes and user-safe messages.
5. API handlers that depend on tools preserve the same core validation and
   result semantics.
6. UI-facing tool results remain renderable without custom per-tool guessing.

---

## 15. Sprint Plan

| Sprint | Goal |
|--------|------|
| 0 | Define the shared tool metadata, input, output, error, and authorization model |
| 1 | Apply the contract to calculator, date-time, about, and conversation tools |
| 2 | Apply the contract to lead, booking, follow-up, pricing, case-study, and estimator tools |
| 3 | Apply the contract to admin and owner-only publishing tools plus auditability rules |

---

## 16. Future Considerations

Deferred items:

1. Tool versioning policies.
2. Streaming tool results.
3. Batch tool execution contracts.
4. Cross-deployment or multi-tenant tool namespaces.