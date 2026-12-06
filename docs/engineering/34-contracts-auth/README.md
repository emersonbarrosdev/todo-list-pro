# T34 / M01 — Contracts & Auth

Status: implementation started, not homologated. Owner authorization 2026-12-06. Base 4adf7d26461df3857741297c5d3ebcf8de58d449, PR #2, CI 47715129160 success. Final M00 independent report and closure: PR #2 comments 7466851575 and 7466883548. Historical planning references to pending M3 or unauthorized T34 are superseded only by these records; release remains blocked. Preserve historical blobs.

## Static findings (reproduction pending)
- A01/A07: Worker issuer not exact/mandatory; temporal claims and key ID checks incomplete.
- A02: global crypto cache not scoped by key configuration.
- A03/A08: Worker accepts test token via runtime environment switch.
- A04/A06: permissive request bodies, inconsistent errors.
- A05: test D1 INSERT binding differs from actual runtime SQL; isolation test must establish positive ownership first.
- A06–A08: Clerk initialization and OTP fallback restore/create mock identity and token from browser storage.
- A09: automatic password creation in Clerk sign-up.
- A10: API client runtime mock persistence, including unauthenticated development fallback.
- A11: OTP success without confirmed preparation.

## Plan
1. Read actual consumers, tests, build and CI configuration; capture baseline.
2. Frontend fail closed; explicit test-only injected SDK/HTTP adapters; retain E2E workflows, network isolation and negative release tests. No implicit password.
3. Worker: official existing Clerk verification dependency where compatible; trusted exact issuer, authorized parties, audience when applicable, key rotation and temporal checks. Test signed synthetic tokens and reject mocks. Document revocation boundary; no live accounts.
4. Shared runtime DTOs, allowlists, stable sanitized errors, owner derived from verified session; legacy compatibility mapping and contract tests. Entitlements server-authoritative per market policy, unknown capacity denies growth. Preserve historic commercial domain; no sale activation.
5. Reproduce positive/negative tests, real Node build, npm audit, coverage >=80% applicable domains, reference/frozen evidence checks, CI and independent review. Rate limits and sensitive reauth require evidence, not promises.

## Boundaries
No main merge, deployment, billing, real credentials/data, provider activation, branch protection changes or M02. D1 migration and sync remain later modules. 22 gates remain pending. Zero Cost First, Security by Design, Privacy by Design, Zero Known Defects and Botan Studio policy apply. No claim of remediation until tests pass. Rollback via reviewable revert of module commits; evolution remains unchanged.
