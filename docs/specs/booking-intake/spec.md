# Booking Intake Feature Spec

> **Status:** Draft v1.0
> **Date:** 2026-03-12
> **Scope:** Conversion-oriented intake that lets an interested visitor request
> a meeting, consultation, or service follow-up directly from the chatbot.

---

## 1. Problem Statement

If the chatbot helps a visitor understand the services but offers no clear next
step, interest is lost. The product needs a structured booking or intake path
so that a qualified visitor can move from exploration to action.

---

## 2. Design Goals

1. **Low-friction conversion** — moving from chat to action should feel easy.
2. **Clear intent capture** — the system should capture what the visitor wants
   next.
3. **Structured handoff** — intake results must be stored in a format that the
   owner can review or act on.
4. **Trustworthy UX** — the chatbot should never imply that a booking is
   confirmed unless the system actually supports confirmation.

---

## 3. Feature Definition

The booking intake feature must support requests such as:

1. Ask for a consultation.
2. Request training information.
3. Request development support follow-up.
4. Ask to be contacted.

The feature must collect:

1. Contact details.
2. Desired service or discussion topic.
3. Preferred next step.
4. Optional availability or scheduling preferences.

---

## 4. Functional Requirements

### 4.1 Intake Flow

The chatbot must be able to guide the visitor through a short intake sequence
and confirm the captured details back to them.

### 4.2 MCP Tool Requirements

Booking intake should use MCP-compatible tools where practical.

Required tool capabilities include:

1. Create an intake record.
2. Validate required contact and request fields.
3. Return a summary of the captured intake.

### 4.3 Outcome States

The system must distinguish between:

1. Intake submitted.
2. Intake invalid.
3. Intake pending review or owner follow-up.
4. Meeting confirmed, if confirmation is later supported.
5. Intake closed, if the request is resolved without confirmation.

### 4.4 Relationship to Lead Qualification

The intake contract must define how intake requests relate to lead
qualification.

Minimum expectations include:

1. `leadId` should be populated when the intake is created from an existing
   qualification flow or a stored lead summary.
2. Intake creation without a prior `leadId` is allowed when a visitor goes
   directly to booking or contact intake.
3. If a lead is linked, the implementation may prefill intake fields using the
   lead's business context, requested support area, urgency, or related
   conversation reference.
4. One lead may produce zero or more intake records if the product allows
   repeated requests over time.
5. Prefill behavior must never fabricate missing contact or scheduling details.

---

## 5. Security and Data Integrity

1. Contact data must be collected intentionally.
2. The chatbot must not fabricate a confirmed booking.
3. Personally identifying information must be handled as protected user data.

---

## 6. Testing Strategy

Required test coverage:

1. A visitor can submit a valid intake request.
2. Missing required fields trigger correction prompts.
3. Intake summaries reflect the submitted data exactly.
4. MCP-backed intake tools validate the submission consistently.

---

## 7. Sprint Plan

| Sprint | Goal |
|--------|------|
| 0 | Define intake schema and request states |
| 1 | Implement intake tools and confirmation UX |
| 2 | Connect intake output to owner follow-up workflows |

---

## 8. Future Considerations

Deferred items:

1. Calendar integration.
2. Automated confirmation emails.
3. Time-zone-aware scheduling suggestions.
4. Organization-specific booking rules.