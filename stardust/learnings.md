# Learnings

### Coverage `path` read as the delivered URL after the path-safety rename
- failure class: path-safety
- evidence: hashouttech.com run, 2026-11-26 — 10 blog pages delivered lowercase (`/blog/aem-as-a-cloud-service-overview`) kept their source key in coverage `path` (`/blog/AEM-As-a-Cloud-Service-Overview`); `assemble.mjs --verify-origin` reported 10 extra + 10 missing, `da-library.mjs` exited 1 ("no content file"), `verify.mjs` failed 9 pages on "broken" links to the delivered paths.
- proposed change: `skills/rollout/scripts/lib.mjs` `publicUrl()` — return `delivery.deployedUrl`'s pathname when set; `assemble.mjs` expected set, `da-library.mjs` delivered list and `verify.mjs` knownPaths read `publicUrl(p)` (applied in this project's copies).
- status: pending

### Source JSON-LD dropped at migration
- failure class: capture-gap
- evidence: optimize P2 `ai-search/jsonld` on 60/60 delivered pages while every capture (`stardust/current/pages/<slug>.html`) carries a schema.org WebPage / BlogPosting block; restored in G-aem as a `JSON-LD` metadata row.
- proposed change: `skills/migrate/reference/content-preservation.md` — list JSON-LD with the metadata carried verbatim, and `skills/deploy/SKILL.md` metadata block — emit the `JSON-LD` row from the capture; `autofix-aem.mjs` eds-jsonld fixer can do the same from the capture instead of returning `manual`.
- status: pending

### verify.mjs treats a widget auto-block link as a broken page link
- failure class: silent-render (false failure)
- evidence: `/ai-engineering` failed verify on `/widgets/ai-pulse-checker.html` — a served code file the stock widget auto-block loads (200 on .aem.live).
- proposed change: `skills/rollout/scripts/verify.mjs` `checkLinks` — skip `/widgets/` and any target that exists as a file in the code branch (applied in this project's copy).
- status: pending
