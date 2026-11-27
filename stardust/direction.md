---
_provenance:
  writtenBy: stardust:replica
  writtenAt: 2026-11-26T11:22:27Z
  againstInput: https://hashouttech.com/
  readArtifacts:
    - stardust/current/PRODUCT.md
    - stardust/current/DESIGN.md
    - stardust/current/DESIGN.json
---

# Direction — preserve mode (same-design migration)

Mode: PRESERVE. The target spec is the captured current state of https://hashouttech.com/,
promoted verbatim (no direct invocation, no creative decisions).

Promoted: current/PRODUCT.md → PRODUCT.md · current/DESIGN.md → DESIGN.md ·
current/DESIGN.json → DESIGN.json (at 2026-11-26T11:22:27Z).

Permitted deltas: ONLY the entries of stardust/replica/inconsistency-register.md
(empty — pure replica).

Fidelity: ia verbatim · design verbatim · content verbatim.

## Hands-off activation

2026-11-26T11:22:27Z — hands-off mode active (invocation flag `--hands-off`). Gates run at full strength; the agent resolves pauses.

Named assumptions:
- Roster: the run's fixed 60-page plan (stardust/.labs/site-plan.json); no volume cap applies, no page outside it is migrated.
- Gate breakpoints: run.json "desktop,mobile" → 1440, 360 (the replica defaults).
- First page first: the 60-page scope was captured in one pass before any recreation, so the two-track opening collapses; the home archetype (landing) is recreated, gated and delivered first.
- Publish decision: publish (given by the run); every delivered page, the redirects sheet and chrome documents go live on aem.live.
- `blog/Demystifying-Adobe&apos;s-Edge-Delivery-Services/` serves the home page on the source; it is delivered as captured (a copy of home) — no content is invented.

## E2 link audit — named decision (2026-11-26)
- Scope extension, repointed to the source site: `/industries/manufacturing-sector/` (linked from the home page and the blog page that serves the home copy). It is outside the fixed 60-page plan; on the source it serves the home page content. Link kept absolute to https://hashouttech.com/industries/manufacturing-sector/.
- No capture gaps: every other internal target is a delivered page (47 unique internal hrefs, all 200 on .aem.live).
