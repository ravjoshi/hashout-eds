# rollout — https://hashouttech.com/ → aem-eds (2026-11-26)

```
rollout — hashouttech.com → aem-eds (main--39f437f2--aemcoder.aem.live)
Pages       60 total · 60 verified · 0 deployed · 0 pending · 0 content-pending · 0 stale · 0 failed
Templates   37 template ids (10 page types, 11 gated archetypes) — 37/37 delivered
Blocks      48 total · 48 converted · 0 pending  (DA library: 56 blocks / 86 variants / 37 templates)
Quality     health 100/100 · open P1 0 / P2 0 / P3 0 (14 source-parity findings informational, 1 accepted)
Pixel table deployed 1440: 60/60 PASS (39 full + 21 documented units waivers; pixel-only 60/60)
            deployed  360: 60/60 PASS (41 full + 19 documented units waivers; pixel-only 60/60)
            wide 2560 report: 0 pages over — gates/all-{1440,360}/summary.md
To deliver  none
Content     none awaiting a content track
```

## Site assembly
- Served sitemap 60 = expected 60; nav/footer `robots: noindex`.
- Redirects sheet `/redirects.json`: 65 rows (trailing-slash / mixed-case source paths), all resolving 200.
  CDN-only rows (EDS 404s them before the sheet): `stardust/rollout/redirects-cdn.tsv` (4 rows, `%20` / `&apos;` paths).
- `/query-index.json`: 60 rows (helix-query.yaml).
- Link audit: 47 unique internal targets, all 200; `/industries/manufacturing-sector/` (outside the plan) kept absolute to the source.
- Render check: 37/37 template first pages (appear, sections, 0 page errors, 0 broken images, hero videos playing).

## Dynamic parity (stardust/qa/dynamics-report.md) — 19/19 checks PASS
| feature | status | owner decision |
|---|---|---|
| contact form, campaign form | interim | A-2 form intake endpoint |
| AI readiness checker | interim | A-3 CORS allowlist for new origins |
| Keka job listings | done | — |
| case-study cards | interim (snapshot) | A-4 Strapi ownership |
| blog rails | interim (authored + index wired) | A-5 newest-first vs curated |
| editorial grids, carousels, AOS, header | done | — |
| hero videos | interim (hotlinked) | A-6 video hosting |
| tags (GTM/GA4, ContentSquare, LinkedIn) | scaffolded off | A-1 tags + consent |
