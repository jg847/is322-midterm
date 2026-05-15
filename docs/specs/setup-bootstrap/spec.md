# Setup and Bootstrap Feature Spec

> **Status:** Draft v1.0
> **Date:** 2026-03-12
> **Scope:** First-run setup, cloned deployment configuration, initial owner
> bootstrap, environment requirements, and replacement of starter branding and
> business content.

---

## 1. Problem Statement

The product is intended to be cloned and reused by other owners, but the spec
set previously described that goal only indirectly through the system, auth,
trust, and admin specs.

Without a dedicated setup/bootstrap spec, critical questions remain implicit:

1. How does a newly cloned deployment become owned by a new admin?
2. Which configuration must be replaced before deployment?
3. Which starter content is safe to keep versus required to replace?
4. How is the desktop publishing target configured for the adopter's own site?

---

## 2. Design Goals

1. **Safe first run** — a cloned deployment must not expose the original
   owner's data, credentials, or operational state.
2. **Clear onboarding** — a new adopter should understand what must be
   configured before the site goes live.
3. **Owner bootstrap certainty** — the first owner/admin creation path must be
   explicit and one-time.
4. **Repeatable setup** — cloned deployments should follow the same setup model
   without requiring architecture changes.

---

## 3. Feature Definition

The setup/bootstrap contract must define the first-run lifecycle for a cloned
deployment:

1. Clone the repository.
2. Configure environment variables and deployment-specific settings.
3. Replace starter branding and business content with deployment-owned values.
4. Establish the first owner/admin.
5. Configure publishing targets for the desktop workflow.
6. Verify that the deployment is safe to expose publicly.

---

## 4. Functional Requirements

### 4.1 First-Run Detection

The product must be able to determine whether a deployment is:

1. Not yet bootstrapped.
2. Bootstrapped with an established owner/admin.

### 4.2 Owner Bootstrap

The setup flow must support a one-time owner bootstrap path that:

1. Creates or designates the first owner/admin.
2. Prevents repeated bootstrap once ownership is established.
3. Records enough state to prove bootstrap completed successfully.

### 4.3 Required Configuration Domains

The setup flow must define required configuration for at least:

1. Site identity and branding.
2. Auth/session configuration.
3. Contact and business content.
4. Publishing destination configuration.
5. Any required secrets or API keys, including the approved Anthropic provider
   configuration for general chat if that path is enabled.

Publishing destination configuration must define at least:

1. A deployment-scoped destination identifier.
2. A destination type such as API endpoint, repository path, local file target,
   or storage bucket.
3. The target location or endpoint reference.
4. The authentication mechanism or secret reference required to publish.
5. Validation rules proving the destination belongs to the current deployment.
6. Whether one or multiple publish destinations are supported by that
   deployment.

### 4.4 Safe Starter Content Rules

The setup flow must make clear which starter values must be replaced before
production use, including:

1. Owner/admin identity.
2. Contact details.
3. Business-facing service claims.
4. Secrets and environment-specific credentials.

### 4.5 Verification Expectations

The setup flow should include a verification checklist or equivalent contract
that confirms:

1. Owner bootstrap is complete.
2. Required secrets are configured.
3. Public content belongs to the adopter's deployment.
4. Desktop publishing targets point to the adopter's own content destination.
5. Provider-backed chat is either configured intentionally or explicitly
   disabled for that deployment.

---

## 5. Security and Reliability

1. A cloned deployment must not be publicly usable before owner/bootstrap
   requirements are satisfied.
2. The setup flow must not ship reusable shared owner credentials.
3. Publishing configuration must be deployment-scoped.
4. Verification failures must be visible rather than silent.
5. Provider secrets must be deployment-scoped and must never be committed as
   starter values.

---

## 6. Testing Strategy

Required test coverage:

1. A fresh cloned deployment exposes the unbootstrapped state correctly.
2. First-owner creation succeeds once.
3. Repeated bootstrap attempts are rejected after setup completes.
4. Deployment-specific content and publishing targets replace starter values.
5. Shared or original credentials are not retained in a fresh clone.
6. Provider-backed chat configuration is validated as configured or explicitly
   disabled before launch.

---

## 7. Sprint Plan

| Sprint | Goal |
|--------|------|
| 0 | Define bootstrap state, required config domains, and safe-starter replacement rules |
| 1 | Implement first-owner setup and verification checks |
| 2 | Connect setup status to auth, admin, and desktop publishing workflows |

---

## 8. Future Considerations

Deferred items:

1. One-click deployment wizards.
2. Hosted setup assistants.
3. Multi-admin setup approval workflows.
4. Importing content from external profile or CMS sources.