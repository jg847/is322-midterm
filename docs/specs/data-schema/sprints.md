# Implementation Plan - Data and Schema

> **Status:** Ready for implementation
> **Source:** `web/docs/specs/data-schema/spec.md` (v1.0)
> **Convention:** Each task is one implementation slice. Validate affected tests after each slice.

## Sprint Summary

| Sprint | Focus | Outcome |
| --- | --- | --- |
| 0 | Canonical entity baseline | Shared entities, identifiers, and role/status literals are stable |
| 1 | Persistence and validation | Record creation/update rules are enforced consistently |
| 2 | Lifecycle and isolation | Cross-user and cross-deployment boundaries are structural, not implied |
| 3 | Evolution safety | Fixtures, migrations, and contract tests protect the shared model from drift |

## Dependency Graph

```text
Sprint 0 (canonical entity baseline)
  -> Sprint 1 (persistence and validation)
     -> Sprint 2 (lifecycle and isolation)
        -> Sprint 3 (fixtures, migrations, and contract tests)
```

Each sprint is independently deployable.

## Requirement -> Sprint Mapping

| Requirement Group | Sprint | Coverage |
| --- | --- | --- |
| Canonical entities, identifiers, and relationships | 0 | Sections 4-5 |
| Validation and write-boundary rules | 1 | Section 8 |
| Lifecycle, isolation, and auditability | 2 | Sections 6-7 |
| Fixture, migration, and contract safety | 3 | Section 9 and schema evolution support |

## Dependencies

1. Setup/bootstrap decisions for deployment ownership
2. Auth/session implementation direction
3. API contract alignment
4. MCP tool contract alignment

## Recommended Execution Order

### Sprint 0: Canonical Entity Baseline

Goal: lock the core entity set and canonical identifiers.

Work:

1. Define canonical entities for user, session, role assignment, owner
   bootstrap, conversation, message, lead, intake, follow-up, content,
   publishing job, and audit event.
2. Define canonical enums or status literals.
3. Define relationship boundaries between the core entities.
4. Define optional message metadata fields for tool-backed, provider-backed,
   and fallback assistant responses.
5. Define repository-port contracts so persistence adapters do not leak storage
   concerns into domain or application logic.

Exit criteria:

1. Every shared record type has an implementation representation.
2. Canonical role and status values are stable.
3. Persistence-facing concerns are isolated behind reusable repository
   contracts.

### Sprint 1: Persistence and Validation Layer

Goal: implement creation/update validation and storage primitives.

Work:

1. Implement schema validation at create/update boundaries.
2. Implement record identifiers and timestamp behavior.
3. Implement relationship validation for cross-record links.

Exit criteria:

1. Invalid records are rejected consistently.
2. Core relationships cannot be written in contradictory states.

### Sprint 2: Lifecycle and Isolation Rules

Goal: implement lifecycle states and authorization-aware data boundaries.

Work:

1. Implement status transitions for conversations, leads, intakes, follow-up,
   content, and publishing jobs.
2. Implement user-scoped and deployment-scoped isolation rules.
3. Implement audit-event generation for important owner actions.

Exit criteria:

1. Lifecycle changes are explicit and validated.
2. Cross-user and cross-deployment access is structurally blocked.

### Sprint 3: Fixtures, Migrations, and Contract Tests

Goal: make the data layer safe to evolve.

Work:

1. Add fixture data for development and tests.
2. Add migration or schema-evolution rules.
3. Add contract tests covering required entities and relationships.

Exit criteria:

1. The data layer can evolve without silent drift.
2. Core entity rules are covered by automated tests.