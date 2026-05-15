# Implementation Plan - Desktop Publisher

> **Status:** Ready for implementation
> **Source:** `web/docs/specs/desktop-publisher/spec.md` (v1.0)
> **Convention:** Each task is one implementation slice. Validate affected tests after each slice.

## Sprint Summary

| Sprint | Focus | Outcome |
| --- | --- | --- |
| 0 | Desktop shell and payload contract | Recording sessions and publish payloads have a stable structure |
| 1 | Transcription and draft generation | Recorded audio can become structured draft content |
| 2 | Validation and publication | Validated payloads can update the website safely |
| 3 | Review, audit, and recovery | Owner control, job tracking, and failure recovery are complete |

## Dependency Graph

```text
Sprint 0 (desktop shell, recording lifecycle, payload schema)
  -> Sprint 1 (transcription and structured draft generation)
       -> Sprint 2 (validation, publishing jobs, automatic update)
            -> Sprint 3 (owner review, audit trail, recovery)
```

Each sprint is independently deployable.

```text
Sprint 3 -> Owner-controlled publishing workflow with audit trail and recovery
Sprint 2 -> Valid audio-derived content can publish safely to the website
Sprint 1 -> Recorded sessions become structured drafts but are not publishable yet
Sprint 0 -> Desktop recording shell exists with durable session metadata
Current  -> No supported owner recording-to-publish workflow
```

## Requirement -> Sprint Mapping

| Requirement Group | Sprint | Coverage |
| --- | --- | --- |
| Recording lifecycle and payload contracts | 0 | Sections 3-5 |
| Transcription and structured update generation | 1 | Sections 4.2-4.3 |
| Automatic website update and MCP publishing tools | 2 | Sections 4.4-4.6 |
| Review control, security, and testing | 3 | Sections 4.5, 6, 7 |

## Sprint 0 - Desktop Shell and Recording Contract

> **Goal:** Create the owner-facing recording foundation and the payload contract that later stages will use.
> **Spec ref:** Sections 2-5
> **Prerequisite:** Setup-bootstrap, auth, publishing-job schema, and trust baselines available

### Task 0.1 - Create recording session lifecycle

**What:** Support microphone permission, recording state, raw-audio preservation, and session metadata.

| Item | Detail |
| --- | --- |
| **Create** | Desktop recording shell with start, stop, and optional pause/resume state model |
| **Spec** | Section 4.1 |
| **Verify** | Raw audio is preserved until explicit discard or successful downstream completion |

### Task 0.2 - Define publish payload contract

**What:** Lock the structured payload shape that the web system will validate later.

| Item | Detail |
| --- | --- |
| **Create** | Publish payload schema for source metadata, transcript, content type, content payload, status, and timestamps |
| **Spec** | Sections 4.3, 5 |
| **Tests (new)** | Payload validation, missing-field rejection |

## Sprint 1 - Transcription and Structured Draft Generation

> **Goal:** Turn recorded sessions into structured draft content tied back to the source audio.
> **Spec ref:** Section 4.2, Section 4.3
> **Prerequisite:** Sprint 0 complete

### Task 1.1 - Add transcription workflow

**What:** Convert recorded audio to transcript text and preserve the source association.

| Item | Detail |
| --- | --- |
| **Create** | Transcription step and transcript metadata linkage |
| **Spec** | Section 4.2 |
| **Verify** | Transcription failures are explicit and do not destroy source audio |

### Task 1.2 - Generate structured draft updates

**What:** Transform transcripts into typed draft content for services, about updates, notes, or proof entries.

| Item | Detail |
| --- | --- |
| **Create** | Draft-generation pipeline for supported content types |
| **Spec** | Section 4.3 |
| **Tests (new)** | Valid draft generation per supported content type |

## Sprint 2 - Validation and Automatic Publication

> **Goal:** Publish only validated audio-derived content into the website content source of truth.
> **Spec ref:** Section 4.4, Section 4.6
> **Prerequisite:** Sprint 1 complete, admin-dashboard and publishing-job baselines available

### Task 2.1 - Add validation gate and publishing-job tracking

**What:** Validate structured publish payloads and create/update a publishing-job record for every attempt.

| Item | Detail |
| --- | --- |
| **Create** | Payload validator and publishing-job lifecycle |
| **Spec** | Section 4.4, Section 4.6 |
| **Verify** | Invalid payloads are rejected without mutating published content |

### Task 2.2 - Implement automatic website update path

**What:** Publish validated content through the configured content destination for the current deployment.

| Item | Detail |
| --- | --- |
| **Create** | Controlled publication path and completion/failure status reporting |
| **Spec** | Section 4.4 |
| **Tests (new)** | Valid publish, invalid publish, deployment-scoped content destination enforcement |

## Sprint 3 - Owner Review, Audit Trail, and Recovery

> **Goal:** Make the publishing workflow safe enough for real operational use.
> **Spec ref:** Section 4.5, Sections 6-7
> **Prerequisite:** Sprint 2 complete

### Task 3.1 - Add explicit owner review mode

**What:** Support a clearly selected publish mode: auto-publish after validation or owner review before publish.

| Item | Detail |
| --- | --- |
| **Create** | Review-control path and explicit mode selection |
| **Spec** | Section 4.5 |
| **Verify** | The workflow never behaves ambiguously about whether human review occurred |

### Task 3.2 - Complete audit and recovery behavior

**What:** Track each published update back to its source session and support failure inspection without corrupting existing content.

| Item | Detail |
| --- | --- |
| **Modify** | Publishing-job audit trail, status visibility, and recovery tooling |
| **Spec** | Sections 6-7 |
| **Tests (new)** | Audit linkage, publish failure recovery, unauthorized publish rejection |