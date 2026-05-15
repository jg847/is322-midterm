# About & Services Feature Spec

> **Status:** Draft v1.0
> **Date:** 2026-03-12
> **Scope:** Conversational explanation of who you are, what services you offer,
> why a business should trust you, and how to contact you.

---

## 1. Problem Statement

A business visitor should not have to infer your value from scattered project
descriptions or generic AI copy. The website needs to answer the most important
commercial questions immediately:

1. Who are you?
2. What services do you offer?
3. Why should a business trust you?
4. How can they contact you?

If those answers are slow, vague, or buried, the site fails as a marketing and
lead-generation surface.

---

## 2. Design Goals

1. **Immediate clarity** — a first-time visitor must quickly understand your
   identity and offer.
2. **Service-first messaging** — the content must emphasize training, strategic
   advice, and development support rather than generic personal biography.
3. **Credibility without fluff** — the chatbot must present concrete evidence,
   differentiators, or proof points instead of empty claims.
4. **Conversion readiness** — responses should make it easy for a business to
   move toward contact.

---

## 3. Content Model

This feature must be backed by structured content that can represent:

1. Personal positioning statement.
2. Service offerings.
3. Expertise areas.
4. Proof points, case studies, or representative outcomes.
5. Contact channels.
6. Optional audio-derived updates that have been validated and published.

### 3.1 Service Fields

Each service entry must support at least:

1. `slug`
2. `title`
3. `summary`
4. `businessProblem`
5. `deliveryFormat`
6. `idealClient`
7. `outcomes`
8. `links`
9. `status`

### 3.2 Proof Point Fields

Each proof entry must support at least:

1. `title`
2. `type`
3. `summary`
4. `relatedServices`
5. `evidence`

---

## 4. Functional Requirements

### 4.1 About and Services Discovery

The chatbot must answer queries such as:

1. "Who are you?"
2. "What services do you offer?"
3. "Do you provide training for teams?"
4. "Can you help with strategy or product direction?"
5. "What kind of development support do you provide?"
6. "How can I contact you?"

### 4.2 Retrieval Behavior

The system must be able to:

1. Return an about summary.
2. List all service offerings.
3. Retrieve a single service by name or slug.
4. Filter services by need, format, or topic.
5. Return proof points that support a service claim.
6. Return the authored contact pathways.

### 4.3 MCP Tool Requirements

About-and-services retrieval should use MCP-compatible tools where practical.

Required tool capabilities include:

1. Return the authored about summary.
2. List services.
3. Load a service by slug, title, or related need.
4. Return proof points tied to a service or credibility question.
5. Return authored contact pathways.

### 4.4 Response Requirements

Responses in this domain must:

1. State clearly who you are and what you help businesses do.
2. Name relevant services explicitly.
3. Include enough detail to be useful without becoming sales fluff.
4. End with an obvious next step such as contacting you or asking for a more
   specific service recommendation.

### 4.5 Freshness and Published Updates

The about-and-services system must be able to reflect newly published content
that originates from the desktop publishing workflow.

That means:

1. Newly approved service or credibility updates must become visible on the
   website without manual page editing.
2. Chat responses must prefer the latest published about-and-services data.
3. Draft or failed audio-derived updates must never appear as public claims.

---

## 5. Security and Data Integrity

1. The system must only expose intentionally authored about-and-services data.
2. Contact information must come from a maintained source of truth.
3. Missing content should produce a graceful fallback rather than a made-up
   answer.
4. Audio-derived updates must pass the same validation and trust rules as any
   manually authored service entry.

---

## 6. Testing Strategy

Required test coverage:

1. Service listing returns the authored services.
2. Service filtering returns only matching offers.
3. Contact requests return the authored contact channels.
4. Proof-point lookups return supporting evidence for a service.
5. Unknown service names return a safe fallback message.
6. Newly published service updates become visible through the retrieval path.
7. MCP-backed about-and-services tools return only authored, published content.

---

## 7. Sprint Plan

| Sprint | Goal |
|--------|------|
| 0 | Define the about-and-services content schema and seed the initial authored data |
| 1 | Add service retrieval tools and chat routing |
| 2 | Add filtering, stronger proof presentation, and clearer contact handoff |

---

## 8. Future Considerations

Deferred items:

1. Rich case study pages with media.
2. Downloadable service sheets or capability statements.
3. Visitor-type-specific landing content.
4. Authenticated private admin-only service notes.