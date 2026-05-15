# System Spec

> **Status:** Draft v1.0
> **Date:** 2026-03-12
> **Scope:** The full product surface around `web/`: homepage chat, user login,
> saved conversation history, MCP-backed tools, structured website content, and
> a companion desktop publishing app that can record audio and update the
> website automatically, plus the shared UI contract that presents all of those
> capabilities coherently, plus the shared data/schema contract that defines
> persistent records and record boundaries, plus the shared API contract that
> defines how clients and tools call the system, plus the shared MCP tool
> contract that defines how deterministic and account-aware tools behave, plus
> the cloned-deployment setup and bootstrap contract.

---

## 1. Problem Statement

The current application is a valid technical scaffold, but it does not yet
define the full product it is supposed to become. Without a system spec, the
project risks turning into a collection of disconnected demos rather than a
single chatbot product with a clear purpose.

The product also needs to work as a reusable GitHub-distributed starter. A
person should be able to clone the repository, configure their own content,
deploy their own site, and become the owner/admin of their own chatbot without
rewriting the architecture.

The app needs a shared contract that answers these questions:

1. What is the chatbot for?
2. Which capabilities are first-class features versus optional extras?
3. How should the homepage chat coordinate tools, content, and user flows?
4. What quality bar applies across all features?
5. How should the interface present those features consistently across public,
   authenticated, owner, and cloned-template contexts?
6. How should shared records be modeled so chat, auth, lead, booking,
   publishing, and admin features stay consistent?
7. How should clients, tools, and companion apps communicate with the server
   consistently?
8. How should MCP-compatible tools declare schemas, errors, and authorization
   consistently across the product?
9. How should a cloned deployment safely replace starter values and establish
   its first owner/admin?

---

## 2. Product Definition

The application is a **chat-first personal brand and services platform** that
also functions as a reusable starter template for other owners.
The homepage chat is the primary interface. The system must support these user
jobs:

1. Solve math and calculation requests quickly and correctly.
2. Help visitors quickly understand who the owner is, what the owner offers,
   and why the owner is credible.
3. Answer open-ended questions through an approved provider-backed assistant
   path when deterministic tools are not the correct fit.
4. Help businesses understand which services fit their training, strategic
   advice, or development support needs.
5. Let signed-in users preserve chat history and return to prior
   conversations from a left-side chat history panel.
6. Let the site owner capture audio from a desktop application and convert that
   into reviewed website updates without manual copy-paste publishing.
7. Let a person clone the repository and operate the same system as the owner
   of their own branded chatbot instance.

The chat UI is not a decorative layer on top of the site. It is the central
interaction model that can answer questions, invoke tools, and direct users to
the right service, proof point, or contact path.

---

## 3. Design Goals

1. **Chat-first navigation** — users should be able to discover the main value
   of the site without browsing menus first.
2. **Provider-backed general chat** — open-ended conversational questions
   should be answered through an approved Anthropic-backed assistant path when
   deterministic tools are not the correct fit.
3. **Deterministic where required** — calculations, dates, service metadata,
   contact details, and links must come from structured data or explicit tools, not free-form
   guessing.
4. **Personal but professional** — the system should feel like a strong
   personal brand surface, not a generic AI playground.
5. **Message clarity** — a business visitor must quickly understand who you
   are, what services you offer, and how to contact you.
6. **Feature separation** — calculator, about/services guidance, and business
   fit guidance remain distinct domains even when they share a single chat UI.
7. **Persistent user context** — signed-in users should be able to leave and
   return without losing their conversation history.
8. **MCP-first operations** — deterministic system functions, account-aware
   chat operations, and content-management actions should be exposed through
   MCP-compatible tools whenever practical.
9. **Progressive growth** — the initial app can start simple, but the spec must
   allow future additions such as persistence, analytics, richer tools, and CMS
   style content management.
10. **Authoring pipeline discipline** — content created from the desktop app
   must flow through a controlled ingestion path so website updates remain
   structured and auditable.
11. **Cloneability** — the repository must be understandable and configurable
    enough that another owner can replace content, admin credentials, and
    settings without redesigning the system.

---

## 4. Core System Requirements

### 4.1 Homepage Chat

The homepage must contain the primary chat interface.

The chat must:

1. Accept free-form user prompts.
2. Display user and assistant messages in a persistent conversation view for
   the current session.
3. Support tool-backed responses for deterministic tasks.
4. Support provider-backed responses for open-ended conversational requests
   when no deterministic tool is the correct route.
5. Offer starter prompts that advertise the major use cases of the site.
6. Return graceful error messages for invalid tool input, provider failures, or
   server failures.

### 4.2 Authentication and Saved Conversations

The product must support user accounts with login.

The signed-in experience must support:

1. User registration or account creation, if registration is enabled.
2. Login and logout.
3. Per-user saved conversation history.
4. A left-side conversation list visible in the chat layout.
5. Selecting an older conversation and restoring it into the main chat view.
6. Starting a new conversation without deleting older ones.

The cloned-instance experience must support:

1. A clearly defined first owner or admin bootstrap path.
2. A way for the adopter to become the admin of their own deployment.
3. Separation between public visitor accounts and owner/admin controls.

Anonymous visitors may still use the site if desired, but persisted chat
history is reserved for authenticated users.

### 4.3 Tool Routing

The system must support explicit tool dispatch for requests that require
reliable structured output.

Initial tool classes:

1. Calculation tools.
2. Date and time tools.
3. About and services lookup tools.
4. Business-fit recommendation tools.
5. Authentication and conversation tools.
6. Lead qualification and booking intake tools.
7. Case study retrieval and proof tools.
8. ROI and estimator tools.
9. Pricing and packaging tools.
10. Contact follow-up and notification tools.
11. Admin and reporting tools.
12. Content publishing or ingestion tools for owner workflows.

Tool usage rules:

1. Deterministic questions should prefer tools over generative answers.
2. Tool outputs may be reformatted for display, but the underlying values must
   remain traceable to the tool result.
3. Open-ended conversational requests may use the approved Anthropic-backed
   assistant path when a deterministic tool is not required.
4. Unknown or unsupported tasks must fail safely and fall back to controlled
   plain-chat messaging rather than hidden behavior.
5. Account and conversation operations should use MCP-compatible tools rather
   than ad hoc hidden side effects where practical.

### 4.4 Structured Content

Business-facing site content must eventually live in structured content files or a content
repository rather than only in hardcoded UI strings.

Required content domains:

1. Identity and positioning summary.
2. Service offerings.
3. Proof points, case studies, or credibility evidence.
4. Expertise areas and delivery formats.
5. Contact methods and call-to-action pathways.
6. Audio-derived drafts, notes, or publishable website updates created through
   the desktop pipeline.
7. Lead qualification and booking intake data where the user has intentionally
   submitted it.
8. Pricing, package, and engagement model information.
9. Consent, retention, and protected-data policies.

The content model must also support owner replacement. A cloned instance must
be able to swap the original owner's business content for the adopter's own
identity, services, pricing, proof, and contact details without changing core
application logic.

### 4.5 Conversation Persistence

Conversation persistence must preserve enough information for a user to revisit
older chats meaningfully.

Each saved conversation must support at least:

1. A conversation identifier.
2. A user identifier.
3. A title or generated label.
4. Chronological message history.
5. Creation and updated timestamps.
6. A status indicating whether the conversation is active, archived, or deleted
   if those modes are supported.

### 4.6 Desktop Publishing Workflow

The product must support a companion desktop application for owner-only content
creation.

The desktop workflow must be able to:

1. Record audio from the user's microphone.
2. Save or stream the audio into a transcription workflow.
3. Convert the recording into structured draft content.
4. Publish approved content so the website updates automatically.
5. Preserve enough metadata to understand where a website update came from.

For cloned deployments, the desktop workflow must be owner-scoped. A cloned
instance owner must be able to use the same desktop publishing model to update
their own site content.

### 4.7 Automatic Website Updates

Automatic updates do not mean uncontrolled writes. The system must define a
safe path from desktop recording to website content.

The publishing flow must support:

1. Draft generation from audio.
2. Validation of the resulting structured content.
3. Safe write operations into the website content source of truth.
4. Regeneration or revalidation steps needed for the web app to reflect the
   new content.
5. A failure state where the previous website content remains intact if the new
   update is invalid.

### 4.8 Extensibility

The app must be able to grow without rewriting the homepage chat. New features
must plug into the existing chat-first model through one or more of:

1. A new tool.
2. A new content source.
3. A new route or panel surfaced by the chat.

### 4.9 Shared UI Contract

The product must define a shared UI contract that covers:

1. Homepage layout regions.
2. Chat message presentation and input behavior.
3. Left-sidebar conversation history behavior.
4. Authentication entry points and protected states.
5. Owner/admin visual treatment.
6. Responsive behavior across desktop, tablet, and mobile.
7. Bounded template customization for cloned deployments.

These interface rules should live in a dedicated UI spec and remain aligned
with the feature requirements in the rest of the system.

### 4.10 Shared Data and Schema Contract

The product must define a shared data/schema contract that covers:

1. User and role records.
2. Session state.
3. Owner bootstrap state for cloned deployments.
4. Conversation and message records.
5. Lead qualification, booking intake, and follow-up records.
6. Business content and publishing-job records.
7. Auditability and deployment-scoped isolation boundaries.

These data rules should live in a dedicated data/schema spec and remain
aligned with the behavioral requirements in the feature specs.

### 4.11 Shared API Contract

The product must define a shared API contract that covers:

1. Request and response shapes.
2. Standard error behavior.
3. Authorization requirements by operation.
4. Chat, auth, conversation, lead, booking, admin, and publishing operations.
5. Bootstrap behavior for cloned deployments.
6. Alignment between API handlers and MCP-backed tools.

These API rules should live in a dedicated API contract spec and remain aligned
with the UI and data/schema contracts.

### 4.12 Shared MCP Tool Contract

The product must define a shared MCP tool contract that covers:

1. Tool naming and descriptions.
2. Input and output schema rules.
3. Standard tool error behavior.
4. Authorization classification for tools.
5. Alignment with API handlers, UI rendering, and persisted records.
6. Coverage for all required tool families across chat, admin, and publishing.

These tool rules should live in a dedicated MCP tool contract spec and remain
aligned with the API and data/schema contracts.

### 4.13 Setup and Bootstrap Contract

The product must define a setup/bootstrap contract that covers:

1. First-run detection for cloned deployments.
2. One-time owner bootstrap.
3. Required replacement of starter branding, contact data, and secrets.
4. Deployment-specific publishing target configuration.
5. Verification that a clone is safe to expose publicly.

These setup rules should live in a dedicated setup/bootstrap spec and remain
aligned with the auth, trust, desktop publishing, and admin contracts.

---

## 5. Shared Architecture Expectations

### 5.1 Presentation Layer

The system must provide:

1. A homepage shell.
2. A chat component.
3. Reusable message rendering.
4. A clear display treatment for tool-backed responses.
5. A left-side conversation sidebar for signed-in users.

The system should also provide a clear way for adopters of the repository to
replace branding, content, and owner-facing controls with minimal code changes.

### 5.2 Authentication and Persistence Layer

The system must provide an authenticated persistence layer that can:

1. Identify the current user.
2. Associate conversations with that user.
3. Load conversation summaries for the left sidebar.
4. Load a full historical conversation into the active chat view.
5. Save new messages into the correct conversation.

The auth model must also support owner bootstrap or seeded admin configuration
for self-hosted cloned instances.

### 5.3 Data Layer

The system must define consistent persistence contracts for:

1. Users and role assignments.
2. Session state.
3. Conversations and messages.
4. Leads, booking requests, and follow-up state.
5. Structured business content.
6. Desktop publishing jobs and audit events.
7. Deployment-scoped owner/bootstrap configuration.

These records may be stored using different infrastructure choices, but they
must preserve stable identifiers, explicit relationships, and authorization
boundaries.

### 5.4 Server Layer

The system must expose at least one chat API endpoint that:

1. Validates request payloads.
2. Routes deterministic queries to tools when appropriate.
3. Routes open-ended non-deterministic requests to an approved provider-backed
   assistant path when configured.
4. Returns a plain JSON response contract.

The broader product must also expose, now or later, an ingestion API or local
publish mechanism that can receive validated updates from the desktop app.

The product should be deployable by third parties who clone the repository,
configure environment variables and content, and run their own instance.

The server layer must also expose a predictable API contract so chat clients,
authenticated user flows, owner/admin dashboards, and desktop publishing
clients can integrate without guessing request or response shapes.

### 5.5 Tool Layer

Each tool must define:

1. A name.
2. An input shape.
3. An output shape.
4. Validation behavior.
5. Error behavior.

The same tool logic should be reusable inside the web app and in MCP server
entry points when practical.

The tool layer must also follow a shared MCP tool contract so tool families use
consistent schemas, error behavior, and authorization rules.

Required MCP-capable tool categories include:

1. Calculator and date-time operations.
2. About-and-services retrieval.
3. Business-fit recommendation.
4. Conversation create, list, load, and optionally rename or archive actions.
5. Lead qualification and booking intake actions.
6. Case study and proof retrieval.
7. ROI and estimator operations.
8. Pricing and packaging retrieval.
9. Follow-up or intake status actions.
10. Admin-facing operational retrieval.
11. Owner-only publishing operations.

### 5.6 UI Layer

The system must define reusable presentation rules for:

1. Layout hierarchy.
2. Message states.
3. Tool-result display patterns.
4. Sidebar and drawer behavior.
5. Auth and protected-state handling.
6. Owner-configurable branding boundaries for cloned deployments.

The UI layer must preserve a stable structure even when business content,
branding, and owner identity are replaced by adopters of the template.

### 5.7 Desktop Layer

The desktop application must provide:

1. Audio recording controls.
2. Local session state for recordings and drafts.
3. A publish action that targets the website content pipeline.
4. Clear status feedback for recording, transcription, validation, publish, and
   failure states.

---

## 6. Security and Reliability

1. All API input must be validated before use.
2. Tool handlers must reject malformed or ambiguous arguments.
3. The system must never invent business, service, or credibility facts that are not present in the
   structured data source.
4. Public contact information must be intentionally authored, not inferred.
5. The app must fail with user-readable messages instead of crashing the chat.
6. Automatic content updates must not overwrite valid website content with
   malformed drafts.
7. Desktop publishing capabilities must be restricted to the site owner or an
   explicitly trusted admin role.
8. A user must not be able to access another user's conversation history.
9. Login, session, and conversation operations must enforce authorization at
   the same boundary where the data is loaded or mutated.
10. Lead, booking, and account data must follow explicit privacy and retention
    rules.
11. Admin tooling must only expose protected operational data to authorized
    owner or admin roles.
12. A cloned deployment must not accidentally retain the original owner's admin
   credentials, secrets, or private operational data.
13. Provider API credentials must remain server-side and must never be exposed
   to public clients.
14. Provider-backed chat must degrade safely when provider access is missing,
   misconfigured, unavailable, or rate-limited.

---

## 7. Testing Strategy

The system should be validated with these test classes:

1. Unit tests for tool logic and validation.
2. API tests for request parsing, routing, and error responses.
3. Authentication and authorization tests.
4. UI tests for major chat flows, sidebar behavior, and starter prompt behavior.
5. Build and typecheck verification for the full app.
6. Desktop workflow tests for recording lifecycle, ingestion payload creation,
   and publish-state handling.
7. Privacy, consent, retention, and admin-authorization tests.
8. Data-model and schema-validation tests.
9. API-contract conformance tests.
10. MCP-tool contract conformance tests.
11. Setup/bootstrap verification tests.

Minimum contract coverage:

1. A deterministic calculator request returns a tool-backed answer.
2. An about-or-services request returns structured business-facing content.
3. A business-fit request returns explicit reasoning tied to known services,
   expertise areas, or proof points.
4. Invalid timezone or invalid calculation inputs return controlled errors.
5. A signed-in user can see prior conversations in the left sidebar and reopen
   one correctly.
6. A user cannot access another user's saved conversations.
7. A lead qualification flow can collect structured business need data safely.
8. A booking intake flow can collect contact intent and requested next steps.
9. A case-study request returns structured proof content.
10. An ROI request returns a deterministic tool-backed estimate.
11. A valid desktop-originated content update can be turned into a website
   update without breaking existing content.
12. An invalid desktop-originated update is rejected safely.
13. A pricing request returns a structured pricing or package explanation.
14. A follow-up event produces the correct next-step state or notification record.
15. Protected user data is handled according to the trust-and-compliance rules.
16. A cloned deployment can be configured so the adopter becomes the owner/admin
   of their own instance.
17. Core records preserve valid relationships across users, conversations,
    leads, intakes, publishing jobs, and owner-scoped operations.
18. Core API operations return stable success, validation, and authorization
   behavior across chat, auth, conversation, admin, and publishing flows.
19. MCP-compatible tools return stable schemas, enforce authorization, and stay
   aligned with API and UI expectations.
20. A fresh clone can be safely bootstrapped without retaining starter secrets,
    starter owner identity, or misconfigured publishing targets.
21. Open-ended chat requests use the approved provider path when configured and
    return a controlled fallback when the provider path is unavailable.

---

## 8. Feature Map

| Feature | Required Outcome |
|---------|------------------|
| Admin Dashboard | Owner can review leads, bookings, content activity, and operational status in one place |
| API Contract | Clients and tools can call the system through stable, authorized, testable server operations |
| About & Services | Visitor quickly understands who you are, what you offer, and how to contact you |
| Auth & Conversations | Signed-in users can log in, save chats, and revisit them from a left sidebar |
| Booking Intake | Interested visitors can move from chat to a clear request or meeting-intent submission |
| Business Fit Assistant | Maps business needs to relevant services and proof points |
| Case Studies | Visitors can see structured, credible proof that supports your service claims |
| Calculator | Reliable arithmetic and expression handling |
| Contact Follow-Up | Qualified or booked visitors receive clear next-step handling after submission |
| Data & Schema | Shared records remain consistent, traceable, and safely isolated across public, user, and owner flows |
| Date & Time | Visitors can request deterministic current date/time information with validated timezone handling |
| Cloneable Owner Template | A person can clone the repo, replace content, and become the owner/admin of their own chatbot |
| Desktop Publisher | Owner can record audio and publish website updates through a controlled pipeline |
| Lead Qualification | The chatbot can collect useful business context without making the interaction feel heavy |
| MCP Tool Contract | Tool families use stable schemas, errors, and authorization rules across chat, APIs, and MCP servers |
| Pricing & Packaging | Visitors can understand engagement models and compare service options clearly |
| Provider-Backed Chat | Visitors can ask open-ended questions and receive grounded conversational answers through the approved Anthropic-backed assistant path |
| ROI Estimator | Visitors can use deterministic business calculators tied to service outcomes |
| Setup & Bootstrap | A cloned deployment can replace starter values, create its first owner/admin, and verify safe configuration before launch |
| Trust & Compliance | The system handles personal, account, and lead data with explicit privacy and authorization rules |
| UI | Public, authenticated, and owner-facing experiences remain coherent, responsive, and reusable across cloned deployments |

---

## 9. Future Considerations

Out of scope for the first implementation, but compatible with this system
spec:

1. Rich case study media galleries.
2. Downloadable sales assets or service one-pagers.
3. Analytics on visitor questions and tool usage.
4. Support for additional or alternative LLM providers beyond the Anthropic baseline.
5. Multi-step editorial approval queues for desktop-originated content.
6. One-click template setup or setup wizard for cloned deployments.