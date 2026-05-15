# Desktop Publisher Feature Spec

> **Status:** Draft v1.0
> **Date:** 2026-03-12
> **Scope:** A desktop application that records audio and turns it into
> structured website updates automatically.

---

## 1. Problem Statement

Updating a personal website is often too manual. Recording ideas out loud is
faster than opening files, writing copy, and formatting new content by hand.

This product needs a companion desktop app that lets the owner:

1. Record audio quickly.
2. Turn that audio into structured draft content.
3. Publish validated updates to the website automatically.

The same model must work for a cloned deployment. A person who clones the
repository and becomes the owner/admin of their own chatbot instance should be
able to use the desktop app to update their own site content.

Without this feature, the site risks becoming stale because the cost of
updating it stays too high.

---

## 2. Design Goals

1. **Fast capture** — starting a recording should require minimal friction.
2. **Structured publishing** — recorded content must end up as website-ready
   data, not an unstructured text blob.
3. **Safe automation** — automatic updates must be validated before they affect
   the public website.
4. **Owner-first workflow** — this is an authoring tool for the site owner, not
   a public feature.
5. **Recoverable pipeline** — failures in transcription or publishing must not
   destroy existing site content.

---

## 3. Feature Definition

The desktop publisher is a separate desktop app that connects to the website's
content pipeline.

It is not tied to a single person or deployment. It must work as an owner tool
for any properly configured cloned instance of the product.

It must support this lifecycle:

1. Record audio.
2. Stop and save the recording session.
3. Transcribe the recording.
4. Convert the transcript into structured website content.
5. Validate the structured content.
6. Publish the update to the website automatically.
7. Surface success or failure to the user.

---

## 4. Functional Requirements

### 4.1 Recording

The desktop app must:

1. Access the system microphone with permission.
2. Start, pause if supported, resume if supported, and stop recording.
3. Show recording status clearly.
4. Preserve the raw audio file until the publish flow is completed or the user
   discards it.

### 4.2 Transcription

The system must support converting recorded audio into text.

Transcription behavior must:

1. Produce a transcript associated with the recording session.
2. Preserve enough metadata to tie the transcript to the original audio.
3. Expose transcription failures clearly.

### 4.3 Structured Update Generation

The transcript must be transformed into one or more structured website update
types such as:

1. A service update.
2. An about or positioning update.
3. A note or announcement entry.
4. A case study or proof-point update.

Canonical `contentType` values for generated updates should include at least:

1. `service`
2. `about`
3. `announcement`
4. `case_study`
5. `proof_point`
6. `pricing_package`
7. `contact_pathway`

Each generated update must include:

1. A content type.
2. Structured fields required by that type.
3. Source metadata linking it back to the recording session.
4. A status such as draft, validated, published, or failed.

### 4.4 Automatic Website Update

The system must support automatic publication after validation.

Publication may occur by API call, local file write, or another controlled
mechanism, but the following must be true:

1. The website content source of truth is updated automatically.
2. The website can reflect the new content without manual editing.
3. Failed updates do not partially corrupt the published state.

The implementation must treat content status and publishing-job status as two
related but separate lifecycles:

1. Content status tracks whether the generated content is `draft`,
   `validated`, `published`, or `failed`.
2. Publishing-job status tracks execution state such as `queued`,
   `processing`, `succeeded`, or `failed`.
3. A successful publishing job may advance content to `published`.
4. A failed publishing job must never imply the related content became
   public.

### 4.5 Review and Control

Even though the goal is automatic updating, the workflow must allow for a
validation gate.

The product must support at least one of these modes:

1. Auto-publish after passing deterministic validation.
2. Owner review before publish.

The chosen mode must be explicit in implementation. Silent ambiguous behavior is
not acceptable.

### 4.6 MCP Tool Requirements

Owner-only publishing and ingestion should use MCP-compatible tools where
practical.

Required tool capabilities include:

1. Validate a structured publish payload.
2. Create or update a publishing-job record.
3. Return explicit publishing status values.
4. Reject unauthorized publish attempts.

---

## 5. Data and Content Contracts

The desktop publisher must produce structured payloads that the web system can
validate.

Minimum payload elements:

1. `id`
2. `sourceType`
3. `sourceAudioPath` or equivalent identifier
4. `transcript`
5. `contentType`
6. `contentPayload`
7. `createdAt`
8. `status`

The payload `status` field refers to the content lifecycle, not the
publishing-job lifecycle.

The website must treat these payloads as untrusted until validation succeeds.

---

## 6. Security and Reliability

1. Only the site `owner_admin` role, or an explicitly delegated
   `trusted_admin` role if supported, may publish content.
2. Audio files and transcripts may contain sensitive material and must not be
   exposed publicly by default.
3. Invalid generated payloads must be rejected safely.
4. Publishing errors must not overwrite existing valid content.
5. The system must preserve an audit trail linking a published update to its
   recording session.
6. A cloned deployment must publish only to that deployment's own configured
   content destination.

---

## 7. Testing Strategy

Required test coverage:

1. Recording state transitions behave correctly.
2. A transcript can be associated with a recording session.
3. Structured update generation produces valid payloads for supported content
   types.
4. A valid payload updates the website content source automatically.
5. An invalid payload is rejected without changing published content.
6. Publish status is visible to the desktop user.
7. MCP-backed publishing tools enforce owner/admin authorization and return
   explicit job status values.

---

## 8. Sprint Plan

| Sprint | Goal |
|--------|------|
| 0 | Define the desktop app shell, recording lifecycle, and content payload schema |
| 1 | Add transcription and structured draft generation |
| 2 | Add validation and automatic website publishing |
| 3 | Add owner review controls, audit trail, and failure recovery |

---

## 9. Future Considerations

Deferred items:

1. Multi-recording service series or episode-style publishing.
2. Speaker diarization or multi-voice recording support.
3. Background sync and offline publish queueing.
4. Embedded audio playback on the website for selected published entries.