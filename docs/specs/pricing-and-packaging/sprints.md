# Implementation Plan - Pricing and Packaging

> **Status:** Ready for implementation
> **Source:** `web/docs/specs/pricing-and-packaging/spec.md` (v1.0)
> **Convention:** Each task is one implementation slice. Validate affected tests after each slice.

## Sprint Summary

| Sprint | Focus | Outcome |
| --- | --- | --- |
| 0 | Package-content baseline | Packages and pricing models exist as authored structured records |
| 1 | Retrieval and comparison | Deterministic package listing, lookup, and comparison are available through tools |
| 2 | Recommendation and handoff | The chat can explain package fit and direct visitors to qualification or booking |

## Dependency Graph

```text
Sprint 0 (package schema and seed data)
  -> Sprint 1 (retrieval and comparison tools)
       -> Sprint 2 (context-aware recommendation and handoff)
```

Each sprint is independently deployable.

```text
Sprint 2 -> Pricing conversations are clear, comparative, and actionable
Sprint 1 -> Packages are retrievable and comparable through tools
Sprint 0 -> Package content exists but is not yet fully surfaced
Current  -> Pricing clarity depends on static explanation only
```

## Requirement -> Sprint Mapping

| Requirement Group | Sprint | Coverage |
| --- | --- | --- |
| Content model | 0 | Section 4.1 |
| MCP-compatible retrieval and comparison | 1 | Section 4.2 |
| Response requirements and downstream linkage | 2 | Section 4.3 |
| Integrity and tests | 0-2 | Sections 5-6 |

## Sprint 0 - Package Schema and Seed Data

> **Goal:** Establish the authored pricing and package records that the product can expose safely.
> **Spec ref:** Sections 2-4.1
> **Prerequisite:** About-services content baseline complete

### Task 0.1 - Define package validation

**What:** Create the record shape for pricing model, price range, included services, ideal client, notes, and publication status.

| Item | Detail |
| --- | --- |
| **Create** | Package record validation and publication rules |
| **Spec** | Section 4.1 |
| **Verify** | Discovery-dependent pricing is represented explicitly rather than as fake fixed prices |

### Task 0.2 - Seed initial package offerings

**What:** Add the initial authored package set that later retrieval and comparison will use.

| Item | Detail |
| --- | --- |
| **Create** | Initial package and pricing-model content set |
| **Spec** | Sections 3-4.1 |
| **Verify** | Only authored pricing content can be surfaced publicly |

## Sprint 1 - Retrieval and Comparison Tools

> **Goal:** Make package information deterministic, structured, and comparable.
> **Spec ref:** Section 4.2
> **Prerequisite:** Sprint 0 complete, MCP tool contract baseline complete

### Task 1.1 - Implement package retrieval operations

**What:** Add operations to list packages and load package details.

| Item | Detail |
| --- | --- |
| **Create** | List-packages and get-package operations |
| **Spec** | Section 4.2 items 1-2 |
| **Tests (new)** | Package listing, package lookup, unpublished-package exclusion |

### Task 1.2 - Add package comparison tool

**What:** Compare two or more packages deterministically using authored fields.

| Item | Detail |
| --- | --- |
| **Create** | `compare_packages` tool with structured differences |
| **Spec** | Section 4.2 item 3 |
| **Verify** | Comparison output never invents price guarantees or missing inclusions |

## Sprint 2 - Recommendation and Handoff

> **Goal:** Help visitors choose the right package and move into conversion flows.
> **Spec ref:** Section 4.3, Sections 5-6
> **Prerequisite:** Sprint 1 complete, business-fit and booking-intake baselines available

### Task 2.1 - Add package-fit recommendations

**What:** Recommend the most appropriate package when enough business context exists.

| Item | Detail |
| --- | --- |
| **Modify** | Chat responses for package-fit recommendation and uncertainty disclosure |
| **Spec** | Section 4.3 |
| **Tests (new)** | Fixed-price package response, discovery-dependent package response, insufficient-context response |

### Task 2.2 - Link package conversations to next steps

**What:** Use qualification or booking as the next step when a visitor is ready to act.

| Item | Detail |
| --- | --- |
| **Modify** | Handoff from package recommendation to lead or intake flows |
| **Spec** | Sections 4.3, 5-6 |
| **Verify** | The chat clearly distinguishes between published pricing info and custom-quote workflows |