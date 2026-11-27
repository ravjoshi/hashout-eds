# Dynamic features — hashouttech.com

<!-- stardust:dynamics triage · replica Phase 2 (preserve-direction) · hands-off · 2026-11-26 ·
     evidence: stardust/current/_dynamics.json (13 source pages probed, 64 raw findings) + extract --dynamics signals on 60/60 pages ·
     draft: stardust/dynamics/dynamic-features.generated-plan.{md,json} · no target host yet (no --target-origin / --migrated probe) -->

Source stack: Next.js (pages router, build `u5o9NCjEC1ZvwzEQBnsfG`), content from a Strapi Cloud instance (GraphQL + media CDN),
Netlify-style forms (`form-name` + `bot-field` honeypot). No site search, no auth/commerce, no locale tree (no `hreflang`).
Hands-off run: every owner decision ships the interim tier and is recorded as a named assumption (A-1 … A-6). No row is decided-out.

## Listings contract

| content type | `<meta name>` fields each page must emit | consumed by |
|---|---|---|
| article (`/blog/**`) | `title`, `description` (the card excerpt — the source `<meta description>` is site-wide boilerplate), `image` (article hero), `publication-date` (the date shown on the source card, ISO `YYYY-MM-DD`), `template: article` | D-06 blog rails (home "latest" 6, industry pages 3, insights "Recommended articles" 3) via `/query-index.json` (`helix-query.yaml`, include `/blog/**`, sort `publication-date` desc) |
| case study (Strapi `documentCards`) | none — no case-study pages in scope; cards ship as authored rows (D-05) | — |
| all other types | none (no listing reads them) | — |

## Features

| # | id | feature | class | reach | disposition | target | reproducibility | status | pattern | decision / owner | evidence |
|---|---|---|---|---|---|---|---|---|---|---|---|
| D-01 | contact-form | "contact" form — name, email, company, message, agreeTerms, stayUpdated (+ `bot-field` honeypot); JS-wired POST to the page, Netlify-style `form-name` | F | 2/60 (lets-talk, campaign/lavacon-2026) | rebuild-native | block | needs-backend | interim | forms | **A-2** intake endpoint (Netlify Forms does not exist on EDS). Interim: definition-driven form, empty submit refused, honeypot kept, local capture with explicit "no backend connected" message | `_dynamics.json` forms on /lets-talk/, /campaign/lavacon-2026/; no `action`, method post |
| D-02 | campaign-form | "campaign-contact-form" — name, company, email, agreeConsent (+ honeypot) plus custom listbox selects (`aria-haspopup`: preferred time slot / topics / webinar session / attendance days) | F (+M controls) | 3/60 (campaign/lavacon-2026, stc-india-summit-2026, webinar-pratheep-arun-raj) | rebuild-native | block | needs-backend | interim | forms | **A-2** (same endpoint decision). Per-campaign select options are authored rows. Not regulated-pii | forms + trigger rows (M "aria-haspopup → target outside DOM" = the custom selects, merged here) |
| D-03 | ai-pulse-checker | AI-readiness URL checker (`AiCalculator`): POSTs `{url}` to `/api/analyze`, PDF via `/api/report-pdf` on the owner's Azure Container Apps service | F / A | 1/60 (ai-engineering) | data-fed | widget | needs-backend | interim | off-origin-data | **A-3** owner adds target origins to the service's CORS allowlist. Interim: widget with endpoint in `scripts/site-config.js`; on CORS/network failure it shows the source's own error copy ("The analysis service is not configured. Please try again later.") — never fabricated results. Flag: **host-bound** (CORS) | page JS chunk; preflight from `*.aem.page` origin → 404/no ACAO; from `https://hashouttech.com` → 200 ACAO `https://hashouttech.com` |
| D-04 | careers-jobs | Open positions list from Keka `careers/api/embedjobs/default/active/<id>` | A | 1/60 (careers) | data-fed | widget | self | pending | off-origin-data | none — public GET, `access-control-allow-origin: *`; snapshot (`data/careers/jobs.json`, `snapshot-api.mjs`) as the failure fallback | `_dynamics.json` /careers/ firstParty/thirdPartyXhr; CORS probe 200 |
| D-05 | case-study-cards | Case-study carousel (4 cards) fed by Strapi GraphQL `documentCards` (sorted `publishedDate:desc`) | A / L | 11/60 (insights + 10 adobe-expertise pages) | static-snapshot | block | needs-business-decision | interim | client-rendered-page (settled DOM) | **A-4** Strapi datasource ownership after migration. Interim: the 4 settled cards ship as authored block rows (document-first). Unfreeze: owner keeps Strapi and wants a live feed → `data-fed` via `snapshot-api.mjs` sync | POST bodies on /insights/, /adobe-expertise/aem-sites/; extract reach 11/60 |
| D-06 | blog-rails | Dated blog-card rails: home "latest" (6), industry pages (3), insights "Recommended articles" (3) | L | 3/13 archetypes (home, industries/bfsi, insights); reach to be confirmed at migrate | index-backed | block | needs-business-decision | interim | listing-index-backed | **A-5** index-driven vs editorially curated. Interim: captured cards ship as authored rows; index top-up wired but off until decided. Needs `helix-query.yaml` + listings contract above | listing candidates `grid grid-cols-1` (hasDate) |
| D-07 | editorial-card-grids | Undated same-site card grids (service / industry / capability links, 3–6 cards) | L | home, industries/bfsi, campaign/lavacon-2026 (+ similar) | static-snapshot | block | self | pending | — (authored content) | none — editorially curated, no feed, no date (reason recorded; unfreeze: never, unless owner asks for automation) | listing candidates `md:p-0 grid`, `flex flex-col` |
| D-08 | carousel | `CarouselSlider` card carousels (prev/next, drag) | M | ≥26/60 | rebuild-native | block | self | pending | — (block JS) | none | `CarouselSlider_carouselTrack` in 26 captures |
| D-09 | aos-reveal | AOS scroll-reveal animations (fade/slide on enter) | M | ≥36/60 | rebuild-native | runtime | self | pending | — (page runtime) | none — replica motion parity; content visible without JS and under `prefers-reduced-motion` | `data-aos` in 36 captures; extract needed an AOS-reveal preload |
| D-10 | header-chrome | Header menus / mobile drawer (chrome only) | M | 60/60 | rebuild-native | runtime | self | pending | chrome-interaction | none — header contract comes from the replica chrome phase (`dynamics-plan --chrome` once it exists) | chrome; no search, no account, no cart, no locale switcher |
| D-11 | hero-videos | Autoplay / muted / loop hero mp4s (no poster) on Strapi media CDN | V | 7/60 (about + 6 industry pages) | embed-passthrough | content | needs-business-decision | interim | media-as-url | **A-6** media hosting once Strapi is retired. Interim: video URL kept as authored content, hotlinked from `*.media.strapiapp.com` | `media.videos` in 7 page records |
| D-12 | strapi-images | All page images on Strapi media CDN | V | 60/60 | static-snapshot | content | self | pending | — (import) | none — images ingest into the content source at import | T "unknown host *.media.strapiapp.com" reclassified (asset CDN, not a tag) |
| D-13 | next-data-routes | Next.js `_next/data/<build>/*.json` route prefetch (40 paths) + `__NEXT_DATA__`, client framework | A / CR | 60/60 | static-snapshot | content | self | delivered-by-capture | client-rendered-page (settled DOM) | none — pages are server-rendered; settled DOM captured 60/60, no blank capture; EDS serves its own routes | 40 A rows + `a-cms-app-settings-object-next-data` + `cr-client-framework-next` merged |
| D-14 | tags-google | GTM + GA4 (`G-9RR86FR7FV`) + DoubleClick, `dataLayer` | T | 60/60 | embed-passthrough | embed | needs-business-decision | scaffolded-awaiting-owner | consent-gated-tags | **A-1** which tags run on the new host + property ids (martech not requested → scaffolded off) | googletagmanager.com, google-analytics.com, stats.g.doubleclick.net; `dataLayer` key |
| D-15 | tags-contentsquare | ContentSquare session replay | T | 60/60 | embed-passthrough | embed | needs-business-decision | scaffolded-awaiting-owner | consent-gated-tags | **A-1** | t.contentsquare.net, c.ba.contentsquare.net |
| D-16 | tags-linkedin | LinkedIn Insight tag (snap.licdn; px/px4.ads conversion pings on campaign pages) | T | 60/60 loader; pings 3/60 (campaigns) | embed-passthrough | embed | needs-business-decision | scaffolded-awaiting-owner | consent-gated-tags | **A-1** | snap.licdn.com, px.ads.linkedin.com, px4.ads.linkedin.com, www.linkedin.com |

Flags: `regulated-pii` — none (no form collects SSN, DOB, account numbers, minors or uploads). `host-bound` — D-03. `source-nonfunctional` / `environment-limit` — none.

### Draft-row reconciliation (64 generated rows → 16 features)

| draft rows | → |
|---|---|
| 40 × `a-first-party-api-get-next-data-*`, `a-cms-app-settings-object-next-data`, `cr-client-framework-next` | D-13 |
| `a-cms-app-settings-object-datalayer`, `t-tag-manager-google-tag-manager`, `t-analytics-google-analytics-ads`, `t-marketing-ad-retargeting-pixel` (doubleclick part) | D-14 |
| `t-analytics-session-replay` | D-15 |
| `t-marketing-ad-retargeting-pixel` (snap.licdn part), `a-unknown-third-party-host-px-ads-linkedin-com`, `t-unknown-third-party-host-px4-ads-linkedin-com`, `t-unknown-third-party-host-www-linkedin-com` | D-16 |
| `a-unknown-third-party-host-favorable-car-…-strapiapp` | D-05 |
| `t-unknown-third-party-host-favorable-car-…-media-st` | D-11, D-12 |
| `a-unknown-third-party-host-hashout-keka-com` | D-04 |
| `f-form-contact-…-7-fields` | D-01 |
| `f-form-campaign-contact-form-…-5-fields`, `m-modal-trigger-aria-haspopup-…` | D-02 |
| `f-form-mt-8-…-1-fields` | D-03 (draft said client-compute; JS shows a remote service — corrected) |
| `l-listing-candidate-grid-grid-cols-1-6-cards`, `…-3-cards` | D-06 |
| `l-listing-candidate-md-p-0-grid-6-cards` | D-07 |
| 4 × `i18n-locale-variants-*` | noise, not a feature: the "locale" tokens are LinkedIn `/in/<profile>` paths and one outbound Experience League `/en/` link; no `hreflang`, no locale tree |
| (not in the draft) carousel, AOS, header chrome | D-08, D-09, D-10 (from extract captures) |

## Decision batch

One message to the owner (hands-off: recorded, each item is a named assumption; the interim tier ships):

- **Backends / endpoints (needs-backend)**
  - **A-2** — Form intake for D-01 contact and D-02 campaign forms: Netlify Forms will not exist on EDS. Name the endpoint (forms service, CRM/marketing-automation endpoint, or a relay). *Assumption shipped:* definition-driven forms with endpoint slot in `scripts/site-config.js` left empty → local capture with an explicit "no backend connected" message.
  - **A-3** — D-03 AI pulse checker: add the EDS preview/live origins (and the production host if it changes) to the Azure analysis service CORS allowlist, or confirm the production host stays `hashouttech.com`. *Assumption shipped:* widget calls the same service; on non-allowlisted hosts it shows the source's own "service not configured" error.
- **Business decisions (needs-business-decision)**
  - **A-1** — Tags on the new host: keep GTM/GA4 (`G-9RR86FR7FV`), ContentSquare, LinkedIn Insight? Consent model? *Assumption shipped:* all scaffolded off (`--martech` not requested); nothing fires until enabled.
  - **A-4** — Strapi datasource ownership: retire Strapi or keep it feeding case-study cards? *Assumption shipped:* case-study cards authored as rows from the settled capture.
  - **A-5** — Blog rails: newest-first from the index, or editorially picked? *Assumption shipped:* captured cards as authored rows; index top-up wired, off.
  - **A-6** — Video hosting: where do the 7 hero mp4s live once Strapi is retired? *Assumption shipped:* hotlinked from the Strapi media CDN.
- **Credentials / human capture** — none.

## Register (decided-out)

| feature | reason | production statement |
|---|---|---|
| — | none: no owner statement and no hard blocker. Named assumptions A-1…A-6 never set decided-out. | — |
