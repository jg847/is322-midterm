# Data and Schema Feature Spec

> **Status:** Draft v1.0
> **Date:** 2026-03-12
> **Scope:** The shared data contract for users, owner/admin roles,
> conversations, messages, qualification records, booking intake, follow-up,
> content publishing, and operational auditability across the product.

---

## 1. Problem Statement

The current spec set defines many behaviors that depend on persistent records,
but it does not yet define a shared data model for those records.

Without a data/schema spec, implementation work will drift into inconsistent
field names, unclear ownership boundaries, duplicate representations of the
same concept, and brittle integrations between chat, admin, publishing, and
cloneable-owner workflows.

The product therefore needs a shared data contract that defines:

1. Which record types exist.
2. Which fields are required for each record type.
3. How records relate to each other.
4. Which boundaries protect public, authenticated, and owner-only data.

---

## 2. Design Goals

1. **Single source of truth** — shared entities should have one canonical
   definition across chat, tools, admin views, and publishing flows.
2. **Clear ownership** — every protected record must have a clear owner,
   scope, or authorization boundary.
3. **Traceable operations** — important mutations should be attributable to a
   user, owner/admin, tool action, or publishing workflow.
4. **Implementation flexibility** — the schema contract should work whether
   records are stored in SQL, document storage, files, or a hybrid model.
5. **Cloneable safety** — cloned deployments must be able to replace owner,
   branding, and business data without inheriting the original deployment's
   private records or secrets.

---

## 3. Schema Scope

This spec defines the shared record model for at least these domains:

1. Users and authentication.
2. Session state.
3. Owner/admin bootstrap and role assignment.
4. Conversations and messages.
5. Lead qualification.
6. Booking or contact intake.
7. Follow-up workflow state.
8. Business content and structured website updates.
9. Publishing jobs and audit history.
10. Deployment-level configuration boundaries.

This spec does not require a specific database vendor or ORM. It defines the
contract the implementation must preserve.

---

## 4. Core Entity Definitions

### 4.1 User

The product must support a user record with at least:

1. `userId`
2. `email` or another unique login identifier
3. `displayName` if supported
4. `role` or role assignments
5. `status`
6. `createdAt`
7. `updatedAt`

User status should support at least active and disabled states.

### 4.2 Session Record

If session state is persisted, the auth model must also support a session or
session-token record with at least:

1. `sessionId`
2. `userId`
3. `status`
4. `createdAt`
5. `expiresAt`
6. `revokedAt` if revocation is supported

### 4.3 Role Assignment

The authorization model must support roles such as:

1. Public or anonymous visitor
2. Authenticated user
3. Owner/admin
4. Optional trusted admin or operator if delegated operational help is needed

If the implementation stores roles as explicit enum or string values, the
recommended canonical values are:

1. `public`
2. `user`
3. `owner_admin`
4. `trusted_admin` if a separate trusted admin role is supported

Role semantics must remain explicit:

1. `owner_admin` is the canonical deployment owner role created or confirmed by
   the bootstrap flow.
2. `owner_admin` always retains bootstrap authority, publishing authority, and
   operational access for that deployment.
3. `trusted_admin` is optional and may be granted by an existing
   `owner_admin` when the deployment wants delegated operational help.
4. `trusted_admin` must never replace or silently inherit bootstrap ownership.
5. A deployment may support multiple `trusted_admin` assignments, but there
   must always be a distinguishable `owner_admin` authority record.

If roles are modeled separately from the user record, the role-assignment
record must include at least:

1. `assignmentId`
2. `userId`
3. `role`
4. `createdAt`
5. `createdBy` if relevant

### 4.4 Owner Bootstrap Record

Because the repository is cloneable, the product must support a clear
first-owner bootstrap model.

If bootstrap state is stored, it must include enough information to answer:

1. Whether an owner/admin has already been established.
2. Which user became the initial owner/admin.
3. When bootstrap occurred.

The implementation must not ship cloned deployments with active owner records,
reusable bootstrap credentials, or the original deployment's admin data.

### 4.5 Conversation

Each saved conversation must include at least:

1. `conversationId`
2. `userId`
3. `title`
4. `status`
5. `createdAt`
6. `updatedAt`

Optional future fields may include archive state, tags, summary text, or
conversation metadata.

### 4.6 Message

Each conversation message must include at least:

1. `messageId`
2. `conversationId`
3. `role`
4. `content`
5. `createdAt`

If tool activity is persisted, message-related storage should also support:

1. `toolName`
2. `toolInput`
3. `toolOutput`
4. `toolStatus`

If provider-backed assistant activity is persisted, message-related storage
should also support:

1. `responseSourceType` such as `tool`, `provider`, or `fallback`
2. `providerName` such as `anthropic`
3. `providerModel` if the implementation stores model identity
4. `providerFailureReason` when a controlled fallback is stored after provider
   failure or unavailability

### 4.7 Lead Qualification Record

Lead qualification records must support at least:

1. `leadId`
2. `conversationId` if the lead came from chat
3. `userId` if the lead is associated with an authenticated user
4. `organizationContext`
5. `problemStatement`
6. `desiredOutcome`
7. `serviceCategory`
8. `urgency`
9. `status`
10. `createdAt`
11. `updatedAt`

### 4.8 Booking Intake Record

Booking or contact-intake records must support at least:

1. `intakeId`
2. `leadId` if linked to a lead qualification result
3. `conversationId` if collected through chat
4. `contactName` if provided
5. `contactEmail` or other contact method
6. `requestedService`
7. `preferredNextStep`
8. `availabilityNotes` if provided
9. `status`
10. `createdAt`
11. `updatedAt`

### 4.9 Follow-Up Record

Follow-up workflow records must support at least:

1. `followUpId`
2. `leadId` or `intakeId`
3. `state`
4. `ownerActionRequired`
5. `lastActionAt`
6. `createdAt`
7. `updatedAt`

### 4.10 Business Content Record

The structured content model must support owner-replaceable business content.

Supported content domains should include at least:

1. Identity or about content
2. Service offerings
3. Case studies or proof points
4. Pricing and package information
5. Contact pathways
6. Announcements or updates generated from the desktop workflow

If modeled as records, each content entry must include at least:

1. `contentId`
2. `contentType`
3. `slug` or equivalent key if needed
4. `contentPayload`
5. `status`
6. `createdAt`
7. `updatedAt`

Canonical `contentType` values should include at least:

1. `about`
2. `service`
3. `announcement`
4. `case_study`
5. `proof_point`
6. `pricing_package`
7. `contact_pathway`

### 4.11 Publishing Job Record

Desktop-originated publishing workflows must support a publish-job or equivalent
record with at least:

1. `publishJobId`
2. `sourceType`
3. `sourceReference`
4. `contentType`
5. `status`
6. `requestedByUserId`
7. `createdAt`
8. `updatedAt`
9. `publishedAt` if successful
10. `errorSummary` if failed

The publishing-job lifecycle must remain distinct from the business-content
lifecycle:

1. A publishing job tracks execution state such as `queued`, `processing`,
   `succeeded`, or `failed`.
2. A business-content record tracks content state such as `draft`,
   `validated`, `published`, or `failed`.
3. A successful publishing job may move a content record from `draft` or
   `validated` to `published`.
4. A failed publishing job must not mark content as `published`; the related
   content record must remain in or return to the last valid non-published
   state, or explicitly enter `failed` if the implementation models content
   failure separately.

### 4.12 Audit Event Record

The system should support auditability for owner/admin and publishing actions.

Audit events should include at least:

1. `auditEventId`
2. `actorUserId` or equivalent actor reference
3. `actionType`
4. `targetType`
5. `targetId`
6. `createdAt`
7. `metadata` sufficient to understand the action safely

### 4.13 Deployment Configuration Boundary

The cloneable-template model requires a deployment-scoped configuration
boundary.

Whether this is stored in files, environment variables, or records, the system
must distinguish deployment-level configuration from user-generated data.

Deployment-scoped data should include at least:

1. Owner-facing branding configuration
2. Contact configuration
3. Feature flags if used
4. Publishing destination configuration
5. Bootstrap state or owner-seeding configuration

---

## 5. Relationship Requirements

The data model must support these relationships:

1. One user can own many conversations.
2. One conversation can contain many messages.
3. One conversation can produce zero or more lead qualification updates.
4. One lead can produce zero or more booking or contact-intake records if the
   product later supports repeated submissions.
5. One intake can have zero or more follow-up records.
6. One owner/admin can trigger many publishing jobs.
7. One publishing job can produce one or more updated business content records
   depending on implementation.

The implementation may realize these relationships in different storage forms,
but the logical relationships must remain consistent.

---

## 6. Status and Lifecycle Requirements

The schema contract must support explicit lifecycle states.

Canonical lifecycle values include:

1. Conversation status should use `active`, `archived`, and `deleted` if
   deletion is supported.
2. Lead qualification status should use `draft`, `qualified`, and `closed` if
   closure is supported.
3. Booking intake status must use `submitted`, `invalid`, `pending_review`,
   `confirmed`, and `closed`.
4. Follow-up state must use exactly `submitted`, `validated`,
   `owner_notified`, `awaiting_response`, and `closed`.
5. Content status must use `draft`, `validated`, `published`, and `failed`.
6. Publishing job status must use `queued`, `processing`, `succeeded`, and
   `failed`.

The implementation must preserve these explicit state values rather than rely
on ambiguous booleans alone.

---

## 7. Security and Isolation Requirements

1. Protected records must be scoped to the correct authenticated user or
   owner/admin role.
2. Public visitors must not be able to read or mutate another user's
   conversations, leads, bookings, or follow-up records.
3. Owner/admin operational data must be isolated per deployment.
4. A cloned deployment must not inherit the original deployment's private user,
   lead, booking, conversation, or audit records by default.
5. Secrets must not be modeled as public content records.
6. Personally identifying information must be marked and handled as protected
   data according to the trust-and-compliance rules.

---

## 8. Validation Requirements

1. Record identifiers must be unique within their scope.
2. Required fields must be enforced at the same boundary where records are
   created or mutated.
3. Referential links such as `conversationId`, `userId`, `leadId`, and
   `intakeId` must be validated before use.
4. State transitions must reject invalid or contradictory changes.
5. Tool-backed writes must produce records that conform to the same schema
   contract as direct application writes.

---

## 9. Testing Strategy

Required test coverage:

1. Core entities can be created with the required fields.
2. Conversations and messages preserve valid relationships.
3. Lead, intake, and follow-up records enforce required linkage and state
   rules.
4. Publishing jobs and content records preserve traceability from source to
   published result.
5. Authorization boundaries prevent cross-user and cross-deployment access.
6. A cloned deployment starts without the original deployment's protected data
   or owner credentials.

---

## 10. Sprint Plan

| Sprint | Goal |
|--------|------|
| 0 | Define canonical entities, identifiers, and relationship boundaries |
| 1 | Implement schema validation and persistence contracts for auth and conversation records |
| 2 | Add lead, booking, follow-up, and publishing record contracts |
| 3 | Add auditability, migration rules, and cloned-deployment bootstrap safeguards |

---

## 11. Future Considerations

Deferred items:

1. Organization or team accounts.
2. Conversation search indexes.
3. CRM synchronization models.
4. Event-sourcing or change-history expansion beyond the minimum audit trail.