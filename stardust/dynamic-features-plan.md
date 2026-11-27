# Dynamic features plan — hashouttech.com

<!-- stardust:dynamics triage · replica Phase 2 · hands-off · 2026-11-26 · rows: stardust/dynamic-features.md (D-01…D-16) -->

Static first, then wire: every page migrates and works as a static page before any phase below
replaces a degradation with live behaviour. Phase 4 (implement) runs at migrate/rollout D2; each
phase ends verified on the published origin at 1440 and 360, a `parity.json` row, a journal entry
and a commit. Hands-off: owner decisions ship the interim tier; named assumptions A-1…A-6 are
listed in `dynamic-features.md` § Decision batch and repeated in `stardust/dynamics/parity.json`.

| phase | rows | deliverables | authoring contract | verification (parity check) | owner decision | effort |
|---|---|---|---|---|---|---|
| P0 static path | D-05, D-07, D-12, D-13 | settled-DOM content for 60/60 pages; images ingested; case-study cards + editorial grids as authored rows | cards block: one row per card (image · title · excerpt · link) | content presence vs capture (replica gate) | A-4 (D-05 interim) | in replica/migrate, no extra |
| P1 interactions | D-08, D-09, D-10 | carousel block JS (prev/next, drag, keyboard); AOS-equivalent reveal in page runtime honouring `prefers-reduced-motion`; header menus/drawer from the header contract | carousel = card rows; reveal is code-only | `interaction` carousel advances; motion-compare vs source; chrome-compare | none | S–M |
| P2 forms | D-01, D-02 | `forms` block (definition-driven, authored Intro/Success rows, campaign select options as rows), honeypot, empty submit refused with live wording, endpoint slot in `scripts/site-config.js` (empty) → local capture + "no backend connected" message | Form block: Intro · Fields (or definition `/data/forms/<name>.json`) · Success · optional Action | `form-flow` on /lets-talk/ and one campaign page: empty → refused, filled → captured, success copy shown | **A-2** intake endpoint | M |
| P3 off-origin data | D-03, D-04 | `widgets/ai-pulse-checker` (POST `/api/analyze`, PDF `/api/report-pdf`, endpoint from `site-config.js`, source error copy on failure); `widgets/careers-jobs` (client GET to Keka, `data/careers/jobs.json` snapshot via `snapshot-api.mjs` as fallback + `_provenance.json`) | widgets: config only (no authored rows) | `api-render` careers list count ≥1 and matches Keka; ai-pulse: on target expect host-bound error copy until A-3, then `flow` returns scores | **A-3** CORS allowlist (D-03); none (D-04) | M |
| P4 listings | D-06 | `helix-query.yaml` (include `/blog/**`, columns title · description · image · publication-date) committed in the code branch, published, polled; listings contract metas on 20 articles; rails as blocks with authored rows, index top-up flag off | rail block: authored card rows; optional `Source: /query-index.json` + `Limit` | `listing` rail renders captured cards; `/query-index.json` 200 with the 20 articles | **A-5** curated vs index | S–M |
| P5 media | D-11 | hero video as authored URL (autoplay/muted/loop, no poster) | hero block: video link row | `media` video element plays, src = authored URL | **A-6** video hosting | S |
| P6 tags | D-14, D-15, D-16 | nothing fires; `--martech` scaffold only on owner request (not requested) | — | `tags-absent` on target (no GTM/GA4/ContentSquare/LinkedIn requests) | **A-1** tags + consent | S (scaffold) |

## Named assumptions (hands-off)

| id | decision | interim shipped | rows | revisit |
|---|---|---|---|---|
| A-1 | which tags/consent run on the new host | all tags off, no martech scaffold | D-14–D-16 | rollout B2 |
| A-2 | form intake endpoint (Netlify Forms gone) | local capture, explicit "no backend connected" | D-01, D-02 | before go-live |
| A-3 | AI pulse service CORS allowlist for target origins | widget wired, source error copy on non-allowlisted host | D-03 | before go-live |
| A-4 | Strapi datasource ownership | case-study cards authored from capture | D-05 | rollout B2 |
| A-5 | blog rails curated vs index | authored rows, index top-up off | D-06 | rollout B2 |
| A-6 | hero video hosting after Strapi | hotlink Strapi media CDN | D-11 | before Strapi retirement |

No row is blocked: no `regulated-pii` form, no hard blocker (source reachable from the probe network; no target config required yet). No decided-out rows.
