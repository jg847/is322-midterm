# Web Specs

> This directory defines what the `web/` application must do. These files are
> product contracts, not implementation notes. Each feature has its own folder
> and its own `spec.md` so the chatbot can evolve without mixing unrelated
> requirements together.

This project is intended to work both as the original site and as a reusable
GitHub-hosted starter that other people can clone, configure, and run as the
owner/admin of their own chatbot instance.

---

## 1. Directory Layout

```text
web/docs/specs/
├── README.md
├── admin-dashboard/
│   ├── spec.md
│   └── sprints.md
├── api-contract/
│   ├── spec.md
│   └── sprints.md
├── auth-conversations/
│   ├── spec.md
│   └── sprints.md
├── booking-intake/
│   ├── spec.md
│   └── sprints.md
├── case-studies/
│   ├── spec.md
│   └── sprints.md
├── contact-followup/
│   ├── spec.md
│   └── sprints.md
├── data-schema/
│   ├── spec.md
│   └── sprints.md
├── date-time/
│   ├── spec.md
│   └── sprints.md
├── about-services/
│   ├── spec.md
│   └── sprints.md
├── business-fit-assistant/
│   ├── spec.md
│   └── sprints.md
├── calculator/
│   ├── spec.md
│   └── sprints.md
├── desktop-publisher/
│   ├── spec.md
│   └── sprints.md
├── lead-qualification/
│   ├── spec.md
│   └── sprints.md
├── mcp-tool-contract/
│   ├── spec.md
│   └── sprints.md
├── pricing-and-packaging/
│   ├── spec.md
│   └── sprints.md
├── roi-estimator/
│   ├── spec.md
│   └── sprints.md
├── setup-bootstrap/
│   ├── spec.md
│   └── sprints.md
├── system/
│   ├── spec.md
│   └── sprints.md
├── ui/
│   ├── spec.md
│   └── sprints.md
└── trust-and-compliance/
  ├── spec.md
  └── sprints.md
```

Convention:
- `system/spec.md` defines the whole application boundary and shared rules.
- Each feature folder defines one capability in isolation.
- Feature specs state the behavior, inputs, outputs, and constraints.
- `sprints.md` defines the recommended execution order for implementing that
  spec without changing the spec's contract.
- Each `sprints.md` follows a reference-inspired implementation-plan format:
  status, source, sprint summary, dependency graph, requirement mapping, and
  sprint-by-sprint execution slices.
- The spec remains the source of truth for what the app must do; the sprint
  file defines the recommended order for how to build it.

---

## 2. Spec Index

| Spec | Status | Purpose |
|------|--------|---------|
| [Admin Dashboard](admin-dashboard/spec.md) | Draft | Defines the owner-facing dashboard for leads, bookings, content publishing, and operational oversight |
| [API Contract](api-contract/spec.md) | Draft | Defines the shared server contract for requests, responses, errors, authorization, and operation groups across chat, auth, conversations, admin, and publishing |
| [Auth & Conversations](auth-conversations/spec.md) | Draft | Defines user login, saved chat history, left-sidebar conversation revisit flows, and MCP-backed conversation operations |
| [Booking Intake](booking-intake/spec.md) | Draft | Defines how the chatbot turns qualified interest into contact requests, meeting requests, or service intake submissions |
| [Case Studies](case-studies/spec.md) | Draft | Defines structured proof content that shows credibility, outcomes, and business relevance |
| [Contact Follow-Up](contact-followup/spec.md) | Draft | Defines confirmation, owner notification, and next-step workflows after a lead or booking request is submitted |
| [Data & Schema](data-schema/spec.md) | Draft | Defines the shared data model, record boundaries, relationships, statuses, and deployment-scoped isolation rules across the product |
| [Date & Time](date-time/spec.md) | Draft | Defines deterministic current date, time, and timezone-aware responses through chat and MCP-compatible tools |
| [System](system/spec.md) | Draft | Defines the whole chatbot product, navigation model, and shared platform rules |
| [Pricing & Packaging](pricing-and-packaging/spec.md) | Draft | Defines how the chatbot explains pricing models, engagement options, and service packaging without confusion |
| [About & Services](about-services/spec.md) | Draft | Defines how the chatbot explains who you are, what services you offer, why businesses should trust you, and how to contact you |
| [Business Fit Assistant](business-fit-assistant/spec.md) | Draft | Defines a higher-value assistant that maps business needs to your services, expertise, and support options |
| [Calculator](calculator/spec.md) | Draft | Defines the chatbot as a reliable calculator with explicit math tool use |
| [Desktop Publisher](desktop-publisher/spec.md) | Draft | Defines a desktop app that records audio and publishes structured website updates automatically |
| [Lead Qualification](lead-qualification/spec.md) | Draft | Defines how the chatbot gathers useful sales context without making the intake feel heavy or awkward |
| [MCP Tool Contract](mcp-tool-contract/spec.md) | Draft | Defines the shared contract for MCP-compatible tool names, schemas, authorization, errors, and cross-layer alignment across chat, API, UI, and persistence |
| [ROI Estimator](roi-estimator/spec.md) | Draft | Defines deterministic business calculators that estimate value, effort, or impact for training, strategy, and development support |
| [Setup & Bootstrap](setup-bootstrap/spec.md) | Draft | Defines first-run owner bootstrap, cloned deployment setup, required configuration, and safe replacement of starter content and publishing targets |
| [Trust & Compliance](trust-and-compliance/spec.md) | Draft | Defines privacy, consent, retention, and protected-data handling requirements across chat, lead, and account features |
| [UI](ui/spec.md) | Draft | Defines the shared layout, interaction states, responsive behavior, and template customization boundaries across the product |

---

## 3. Product Intent

This chatbot is not a generic demo. It is a personal utility surface with
eight core jobs:

1. Act as a trustworthy calculator.
2. Explain clearly who you are and what kind of expert support you provide.
3. Help businesses understand which of your services fit their training,
  strategic, or development needs.
4. Let signed-in users keep and revisit their chat history from a left-side
  conversation list.
5. Accept new audio-recorded content from a desktop app and turn that into
  website updates with minimal manual work.
6. Let a cloned deployment replace starter content and become the owner/admin
  of its own chatbot instance.
7. Present those capabilities through a consistent, responsive, reusable UI
  that cloned owners can brand without rewriting the app structure.
8. Support approved Anthropic-backed general chat for open-ended questions
   while preserving deterministic tool behavior for calculations, date/time,
   and other structured operations.

The highest-value supporting features are lead qualification, booking intake,
case studies, ROI-style estimators, pricing clarity, follow-up workflows,
operational visibility, and trust/compliance controls because they move the
product closer to real client conversion and sustainable operation.

Those features also depend on a shared data contract so records for users,
conversations, leads, bookings, publishing actions, and owner/bootstrap state
stay consistent across tools and UI surfaces.

They also depend on a shared API contract so the chat UI, sidebar, admin
dashboard, and desktop publisher can call the server with stable request,
response, error, and authorization rules.

They also depend on a shared MCP tool contract so deterministic and
account-aware operations follow one consistent input/output/authorization model
across chat routing, API handlers, and MCP servers.

The product is also intended to be reusable: a person should be able to clone
the repository, replace the business content with their own, and become the
admin of their own deployed chatbot plus desktop publishing workflow.

That means every future feature should strengthen one of these jobs or improve
the shared experience across them.

---

## 4. Writing Rules

- Specs describe behavior, not file-level implementation.
- Specs must be testable. Vague goals like "feel smart" are not sufficient.
- Shared requirements belong in the system spec. Feature-specific behavior
  belongs in the feature spec.
- New features should be added as sibling folders, not appended to unrelated
  specs.