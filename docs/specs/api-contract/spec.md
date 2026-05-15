# API Contract Feature Spec

> **Status:** Draft v1.0
> **Date:** 2026-03-12
> **Scope:** The shared request/response contract for chat, auth,
> conversations, leads, booking intake, admin operations, publishing, and
> cloneable-owner bootstrap flows.

---

## 1. Problem Statement

The current spec set defines what the product must do, how its data should be
modeled, and how its UI should behave, but it does not yet define the stable
server contract that connects those layers.

Without an API contract spec, the product risks:

1. UI surfaces expecting payloads that the server does not actually return.
2. MCP-backed operations and normal application routes drifting apart.
3. Inconsistent error handling across chat, auth, admin, and publishing flows.
4. Cloneable deployments inheriting unclear or fragile setup behavior.

The product therefore needs a shared API contract that defines:

1. Which operations are exposed.
2. What requests those operations accept.
3. What responses and errors they return.
4. Which authorization boundary applies to each operation.

---

## 2. Design Goals

1. **Stable integration surface** — UI, tools, and companion apps must be able
   to rely on predictable request and response shapes.
2. **Explicit authorization** — every operation must clearly state whether it
   is public, authenticated, or owner/admin-only.
3. **Consistent failures** — validation, authentication, authorization, not
   found, and internal failures must follow predictable patterns.
4. **Traceable writes** — write operations must map clearly to the shared
   records defined by the data/schema spec.
5. **Cloneable reproducibility** — cloned deployments must expose the same
   contract even when their content, owner, and branding differ.

---

## 3. Contract Scope

This spec defines the shared API surface for at least these domains:

1. Chat submission and message generation.
2. Session lookup, sign-in, sign-out, and first-owner bootstrap.
3. Conversation list, load, create, and message append flows.
4. Lead qualification and booking-intake writes.
5. Follow-up status retrieval or mutation.
6. Owner/admin dashboard retrieval.
7. Desktop publishing and publishing-job status.

Deterministic utility and content-retrieval features such as calculator,
date/time, about-and-services, business-fit, case-study, pricing, and ROI
behavior may be surfaced through the primary chat API plus tool-invocation
metadata rather than requiring separate public standalone endpoints. If the
implementation adds dedicated endpoints for those capabilities later, they must
still follow this same shared request/response/error model.

This spec may be implemented as REST endpoints, route handlers, RPC-style
handlers, or a hybrid model. The transport choice may vary, but the contract
behavior must remain consistent.

---

## 4. Shared Contract Rules

Authorization terms in this spec should align to the canonical shared-role
model:

1. Public operations align to `public` access.
2. Authenticated operations align to the `user` role.
3. Owner/admin operations align to the `owner_admin` role, or to an explicitly
   delegated `trusted_admin` role only where the owning feature spec allows it.

### 4.1 Request Rules

All API operations must define:

1. A route or operation name.
2. An allowed method or invocation type.
3. Required input fields.
4. Optional input fields.
5. Validation behavior.
6. Authentication or authorization requirement.

### 4.2 Response Rules

All successful responses must return enough information for the caller to:

1. Understand the result.
2. Identify created or updated records when relevant.
3. Distinguish plain conversational output from structured tool-backed output.
4. Render the correct UI state without guessing.

### 4.3 Error Rules

Error responses must be explicit and consistent.

The API contract must support at least these error classes:

1. Validation failure.
2. Authentication required.
3. Forbidden access.
4. Not found.
5. Conflict where a state transition or bootstrap action is no longer valid.
6. Internal server failure.

Error payloads should include at least:

1. A machine-readable error code.
2. A user-displayable message.
3. Optional field-level details when validation fails.

### 4.4 Side-Effect Rules

Any API operation that creates, mutates, or deletes data must document:

1. Which records it reads.
2. Which records it writes.
3. Whether it triggers downstream effects such as tool execution, follow-up
   creation, or publish jobs.

---

## 5. Operation Groups

### 5.1 Chat API

The chat API must support a primary message submission operation.

It must be able to:

1. Accept a user message.
2. Accept an existing `conversationId` if the user is continuing a saved chat.
3. Create a new conversation if needed.
4. Route deterministic requests to tools where appropriate.
5. Route open-ended conversational requests to the approved Anthropic-backed
   assistant path when deterministic tools are not the correct fit.
6. Return assistant output and any structured tool-result metadata needed by
   the UI.

This route may serve as the primary server surface for calculator, date/time,
about-and-services, business-fit, case-study, pricing, and ROI behavior when
those capabilities are invoked conversationally rather than through dedicated
standalone endpoints.

The chat contract should define at least:

1. Input fields such as `message`, `conversationId`, and session context if
   needed.
2. Output fields such as `conversationId`, `assistantMessage`, and any
   `toolResult`, `toolInvocations`, or provider metadata.
3. Error behavior for invalid message payloads, provider-unavailable states, or
   unsupported inputs.

When a provider-backed response is returned, the contract should make it
possible for the caller to distinguish that outcome from a deterministic
tool-backed response or a local controlled fallback.

### 5.2 Auth and Session API

The auth contract must support:

1. Sign in.
2. Sign out.
3. Current-session lookup.
4. Optional registration if enabled.
5. First-owner bootstrap for a newly cloned deployment.

The bootstrap contract must define:

1. How the system determines whether an owner already exists.
2. How the first owner/admin is created.
3. How repeat bootstrap attempts fail once ownership is established.

### 5.3 Conversation API

The conversation contract must support:

1. Listing a signed-in user's conversation summaries.
2. Creating a new conversation.
3. Loading a conversation by identifier.
4. Appending or saving messages.
5. Optional rename, archive, or delete behavior later.

Conversation operations must return only the authenticated user's data unless
an owner/admin workflow explicitly requires broader access.

### 5.4 Lead Qualification API

The lead qualification contract must support:

1. Creating or updating a qualification record.
2. Validating or normalizing qualification fields.
3. Returning a structured qualification summary.

The contract should define how a lead record links to:

1. The current conversation.
2. The authenticated user if present.
3. The recommended service category and urgency state.

### 5.5 Booking Intake API

The booking or contact-intake contract must support:

1. Creating an intake record.
2. Validating contact and request fields.
3. Returning a submitted or invalid state.
4. Linking an intake to a lead record or conversation where applicable.

The API must not imply confirmed scheduling unless real confirmation logic
exists.

### 5.6 Follow-Up API

The follow-up contract should support:

1. Creating or updating follow-up state after lead or intake submission.
2. Retrieving follow-up status for owner/admin workflows.
3. Returning explicit state values rather than ambiguous flags.

### 5.7 Admin API

The admin contract must support owner/admin-only retrieval of:

1. Lead summaries.
2. Booking or intake summaries.
3. Follow-up status counts or queues.
4. Recent publishing activity.
5. Conversation or topic summary metrics if exposed.

Admin operations must always be scoped to the current deployment and authorized
owner/admin users.

Minimum summary response shapes should include:

1. A lead queue collection with `leadId`, urgency, recommended service, status,
   and `updatedAt`.
2. A booking queue collection with `intakeId`, requested service,
   preferred next step, status, and `updatedAt`.
3. A follow-up summary object keyed by canonical follow-up states.
4. A publishing activity collection with `publishJobId`, `contentType`, job
   status, actor reference, and `updatedAt`.
5. A conversation metrics object that declares its time window and the exact
   measures being reported.

### 5.8 Publishing API

The publishing contract must support desktop-app or owner-initiated content
updates.

It must be able to:

1. Accept structured content payloads or publish requests.
2. Validate the payload against the content rules.
3. Create a publishing-job or equivalent record.
4. Return job status and failure information.
5. Protect the content source of truth from invalid writes.

The contract should also support a status lookup operation for long-running or
recoverable publishing workflows.

Publishing responses must preserve the distinction between content lifecycle
and publishing-job lifecycle:

1. Content status uses `draft`, `validated`, `published`, or `failed`.
2. Publishing-job status uses `queued`, `processing`, `succeeded`, or `failed`.
3. A `succeeded` publishing job may move related content to `published`.
4. A `failed` publishing job must not imply the related content became public.

### 5.9 Concrete Payload Examples

The examples below are illustrative contract examples. Implementations may add
fields, but they must not remove the core meaning of these request, response,
and error shapes.

#### Example: Chat Request

```json
{
   "message": "What time is it in UTC?",
   "conversationId": "conv_123",
   "clientMessageId": "msg_client_001"
}
```

#### Example: Chat Success Response

```json
{
   "conversationId": "conv_123",
   "assistantMessage": {
      "messageId": "msg_assistant_002",
      "role": "assistant",
      "content": "The current time in UTC is 14:32:11.",
      "createdAt": "2026-03-12T14:32:11Z"
   },
   "toolInvocations": [
      {
         "toolName": "current_date_time",
         "status": "succeeded"
      }
   ],
   "toolResult": {
      "toolName": "current_date_time",
      "timezone": "UTC",
      "isoDateTime": "2026-03-12T14:32:11Z",
      "displayValue": "2026-03-12 14:32:11 UTC"
   }
}
```

#### Example: Provider-Backed Chat Success Response

```json
{
   "conversationId": "conv_125",
   "assistantMessage": {
      "messageId": "msg_assistant_010",
      "role": "assistant",
      "content": "Based on what you described, the strongest fit is a focused strategy-and-training engagement that helps your product team improve prioritization, discovery habits, and decision quality.",
      "createdAt": "2026-03-12T14:36:20Z"
   },
   "responseSource": {
      "type": "provider",
      "provider": "anthropic",
      "model": "claude-3-5-sonnet-latest"
   }
}
```

#### Example: Provider Fallback Chat Response

```json
{
   "conversationId": "conv_126",
   "assistantMessage": {
      "messageId": "msg_assistant_011",
      "role": "assistant",
      "content": "I can help with services, calculations, and date or time questions right now, but the broader assistant response path is temporarily unavailable.",
      "createdAt": "2026-03-12T14:37:10Z"
   },
   "responseSource": {
      "type": "fallback",
      "reason": "provider_unavailable"
   }
}
```

#### Example: Session Lookup Response

```json
{
   "authenticated": true,
   "user": {
      "userId": "user_001",
      "email": "owner@example.com",
      "displayName": "Site Owner",
      "role": "owner_admin"
   },
   "session": {
      "sessionId": "sess_001",
      "expiresAt": "2026-03-12T18:00:00Z"
   }
}
```

#### Example: Conversation List Response

```json
{
   "conversations": [
      {
         "conversationId": "conv_123",
         "title": "Training options for product teams",
         "status": "active",
         "updatedAt": "2026-03-12T14:10:00Z"
      },
      {
         "conversationId": "conv_124",
         "title": "Pricing for strategy advisory",
         "status": "archived",
         "updatedAt": "2026-03-11T19:22:00Z"
      }
   ]
}
```

#### Example: Lead Qualification Request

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

#### Example: Lead Qualification Response

```json
{
   "lead": {
      "leadId": "lead_001",
      "conversationId": "conv_123",
      "status": "qualified",
      "serviceCategory": "training",
      "urgency": "this_quarter",
      "updatedAt": "2026-03-12T14:40:00Z"
   },
   "summary": "Qualified lead for training support focused on prioritization and product discovery."
}
```

#### Example: Booking Intake Request

```json
{
   "leadId": "lead_001",
   "conversationId": "conv_123",
   "contactName": "Jordan Smith",
   "contactEmail": "jordan@example.com",
   "requestedService": "training",
   "preferredNextStep": "consultation_call",
   "availabilityNotes": "Available Tuesdays and Thursdays after 2 PM ET"
}
```

#### Example: Booking Intake Response

```json
{
   "intake": {
      "intakeId": "intake_001",
      "status": "submitted",
      "leadId": "lead_001",
      "conversationId": "conv_123",
      "createdAt": "2026-03-12T14:45:00Z"
   },
   "followUp": {
      "followUpId": "follow_001",
      "state": "submitted"
   },
   "message": "Your request has been submitted. The owner can now review it and follow up."
}
```

#### Example: Admin Summary Response

```json
{
   "summary": {
      "newLeads": 3,
      "openIntakes": 2,
      "followUpAwaitingResponse": 4,
      "recentPublishJobs": 1
   },
   "generatedAt": "2026-03-12T15:00:00Z"
}
```

#### Example: Publish Request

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

#### Example: Publish Response

```json
{
   "publishJob": {
      "publishJobId": "publish_001",
      "status": "queued",
      "contentType": "service",
      "createdAt": "2026-03-12T15:05:00Z"
   },
   "message": "Publish job accepted and queued for validation."
}
```

#### Example: Validation Error Response

```json
{
   "error": {
      "code": "validation_error",
      "message": "One or more fields are invalid.",
      "details": {
         "contactEmail": "A valid email address is required."
      }
   }
}
```

#### Example: Authorization Error Response

```json
{
   "error": {
      "code": "forbidden",
      "message": "You do not have permission to access this resource."
   }
}
```

---

## 6. Authorization Requirements

Each API operation must be classified as one of:

1. Public.
2. Authenticated-user only.
3. Owner/admin only.

Minimum expectations:

1. Public operations may include basic chat access if anonymous chat is
   supported.
2. Conversation-history operations must be authenticated-user only.
3. Admin and publishing operations must be owner/admin only.
4. Bootstrap operations must be restricted so only the valid first-owner setup
   path can use them.
5. Provider credentials and provider request execution must remain server-side
   even when the initiating chat operation is public.

---

## 7. Data Contract Alignment

API operations must align with the entities in the data/schema spec.

At minimum, the contract must clearly map operations to these records:

1. `User`
2. `Session Record`
3. `Role Assignment`
4. `Owner Bootstrap Record`
5. `Conversation`
6. `Message`
7. `Lead Qualification Record`
8. `Booking Intake Record`
9. `Follow-Up Record`
10. `Business Content Record`
11. `Publishing Job Record`
12. `Audit Event Record`

If a route mutates one of these records, the API contract must state that
explicitly.

---

## 8. UI Contract Alignment

The API contract must return enough information to support the UI spec without
forcing the UI to infer hidden state.

That includes support for:

1. Left-sidebar conversation lists.
2. Active conversation restoration.
3. Message loading and error states.
4. Tool-result rendering.
5. Auth-required and forbidden states.
6. Owner/admin dashboard summaries.
7. Publishing status displays.

---

## 9. MCP Alignment

The product uses MCP-compatible tools for deterministic and account-aware
operations when practical.

The API contract must therefore define the relationship between API handlers
and tool execution clearly.

Required alignment rules:

1. Deterministic API behavior must not conflict with MCP tool behavior.
2. API responses may wrap or reformat tool output for UI use, but the
   underlying result must remain traceable.
3. Conversation, lead, booking, admin, and publishing operations that are also
   exposed as tools should preserve the same core validation rules.

---

## 10. Testing Strategy

Required test coverage:

1. Valid requests return contract-compliant success payloads.
2. Invalid requests return structured validation failures.
3. Auth-protected operations reject unauthenticated access.
4. Owner/admin operations reject unauthorized users.
5. Conversation routes only expose the caller's own records.
6. Bootstrap routes allow first-owner creation once and reject repeated setup.
7. Publishing routes preserve safe failure behavior when payload validation
   fails.
8. API responses provide enough state for the UI contract and data/schema
   contract to remain aligned.

---

## 11. Sprint Plan

| Sprint | Goal |
|--------|------|
| 0 | Define shared request, response, error, and authorization patterns |
| 1 | Define chat, auth, and conversation contracts |
| 2 | Define lead, booking, follow-up, and admin contracts |
| 3 | Define publishing, bootstrap, and long-running status contracts |

---

## 12. Future Considerations

Deferred items:

1. Streaming chat contracts.
2. Webhook contracts for follow-up or notifications.
3. Public API versioning policy.
4. Multi-tenant or organization-scoped API variants.