# Journal — hashouttech.com replica

## replica · extract (2026-11-26)

- `extract --prep --dynamics --pages <60 planned URLs>` — 60/60 pages captured, Playwright headless, no bot wall; cookie banner auto-accepted.
- Site animates sections in with AOS; a second pass with an AOS-reveal preload (`stardust/.work/extract/aos-reveal-preload.mjs`) captured the end state. Live gate captures must reveal AOS the same way.
- `blog/Demystifying-Adobe&apos;s-Edge-Delivery-Services/` serves the home page (HTTP 200) — `duplicateOf: index`, typed landing.
- Types: landing 2 · article 20 · program 13 · solution 7 · industry 6 · campaign 3 · static 3 · form 1 · listing 1 · unique 4 (about, careers, how-we-do, industries).
- Fonts: Satoshi Variable (woff2), Sometype Mono (ttf). Dynamics: Next.js; Strapi GraphQL on 11 pages, Keka jobs API on careers, Netlify-style forms (lets-talk, campaigns), URL checker on ai-engineering, GA4/GTM, ContentSquare, LinkedIn Insight.
- Roster: the run's fixed 60-page plan; no volume cap applies.

## dynamics · detect (2026-11-26)

- Scripts copied to `stardust/scripts/dynamics/`. `dynamics-detect.mjs --urls <9 archetype reps + careers, ai-engineering, 2 extra campaigns> --reach stardust/current` — 13/13 pages 200, one browser, sequential; 64 raw findings → `stardust/current/_dynamics.json`.
- Strapi GraphQL `documentCards` POST seen on `/adobe-expertise/aem-sites/` and `/insights/` (reach 11/60 from extract); Keka `embedjobs` GET on `/careers/`; JS-wired forms with `bot-field` + `form-name` (Netlify-style) on lets-talk + 3 campaigns; ai-engineering `AiCalculator` form posts to an owner-run Azure Container Apps analysis/report service (found in the page's JS chunk, not submitted).
- 7 autoplay/muted/loop hero mp4s on Strapi media (about + 6 industry pages). No search, no auth/commerce, no hreflang (I18N rows are LinkedIn `/in/` profile URLs — noise).

## dynamics · classify (2026-11-26)

- `dynamics-plan.mjs --out stardust/dynamics` drafted 64 rows (self 7 · owner batch 57). Vendor rows added to `stardust/scripts/dynamics/vendors.json`: Strapi Cloud API, Strapi media CDN, Keka careers feed, LinkedIn px pixel.
- Reclassified: 40 `_next/data` rows + `__NEXT_DATA__` + framework → one CR/A row (server-rendered, delivered by capture); Strapi media host is an asset CDN, not a tag; 4 I18N rows are LinkedIn `/in/` profile URLs (noise). Keka embedjobs answers `ACAO: *`; the ai-engineering analysis service allowlists `https://hashouttech.com` only (host-bound off-origin).

## dynamics · triage (2026-11-26)

- Curated into `stardust/dynamic-features.md` (16 rows, every row dispositioned) + `stardust/dynamic-features-plan.md` (P0–P6).
- Hands-off named assumptions A-1 tags off · A-2 form intake local capture · A-3 AI-pulse CORS · A-4 Strapi case-study cards authored · A-5 blog rails authored rows · A-6 hero videos hotlinked. No regulated-pii, no blocked rows, no decided-out.

## replica · preserve-direction (2026-11-26)

- current/PRODUCT.md, DESIGN.md, DESIGN.json promoted verbatim to the project root; `stardust/direction.md` written (preserve mode, hands-off assumptions).
- Inconsistency register empty — pure replica.
- Dynamics: 16 rows in `stardust/dynamic-features.md`, none blocked; forms, URL checker, case-study cards, blog rows, videos and tags ship their interim tier under named assumptions A-1…A-6.

## source-fidelity-gate — index (2026-11-26)

- Prototype `stardust/prototypes/index-proposed.html` + canon.css/canon.js (shared, created here) + index.css/index.js; assets under `stardust/prototypes/assets/`.
- Gate: 1440 pixel 0.10% Δh 0 · 360 pixel 0.23% Δh 0 · content-diff 0🔴/0🟡 · Clipped 0 · overflow ok · units 18/18 · cap-probe PASS (2560) · header contract PASS (drawer + 4 submenus at 360).
- Capture flags (reuse identically): `NODE_OPTIONS="--import <abs>/stardust/.work/extract/aos-reveal-preload.mjs"` on every instrument, `--main main`, no --consent/--dismiss.
- Accepted (stardust/replica/accepted.json): header scrolled-bg instrument timing; 360 footer title span hanging-space box.
- Motion: AOS (50 elements), header scroll morph, hero 10 s carousel, accordion, hovers implemented; Lenis smooth scroll observed but deferred to delivery.
- Rounds: 1440 3/3 (iter1 header contract + units missing, iter2 MENU cascade), 360 2 counted + confirmation.

## source-fidelity-gate — blog-why-your-tech-stack-needs-to-speak-two-language (2026-11-26)
- Archetype for page type `article` (20 blog posts). Prototype stardust/prototypes/blog-why-your-tech-stack-needs-to-speak-two-language-proposed.html = canon.css/canon.js + blog-why-your-tech-stack-needs-to-speak-two-language.css (BlogDetails module lifted from /_next/static/css/ea05944e104a0270.css).
- source-spec compare: 0 sections / 0 nodes off at 1440 and 360 on the first authoring pass.
- 1440: pixel 0.00%, Δh 0, Clipped 0, content-diff 0 red / 0 yellow (1 auto-accepted renamed avatar), overflow ok, chrome-parity pass (1 accepted). Rounds 2 (iter1 --full, iter2 post-motion pixel).
- 360: pixel 0.00%, Δh 0, Clipped 0, content-diff clean, overflow ok, chrome-parity pass (2 accepted). Rounds 1.
- cap-probe PASS at 2560 (0/3). Unit geometry PASS 4/4 both widths (new families blog-tag, blog-blockquote in units.json).
- Motion: only header scroll-morph (canon) + Lenis fired on live; hovers on article link/tag/avatar dead; no AOS entrances on this template.
- Capture flags as index: NODE_OPTIONS aos-reveal preload, --main main, no consent/dismiss. Canon unchanged; 5 article tokens proposed for canon :root.

## source-fidelity-gate — adobe-expertise-aem-sites (2026-11-26)
- Program archetype (13 Adobe expertise pages), prototype stardust/prototypes/adobe-expertise-aem-sites-proposed.html + adobe-expertise-aem-sites.css/.js on canon (unchanged).
- 1440: pixel 0.36%, Δh 0, Clipped 0, content-diff 0 red / 0 yellow, overflow ok, units PASS 33, chrome-parity pass (1 accepted). Rounds 3 (iter1 --full: 2 missing arrow aria-labels; iter2: mis-declared doc-tag unit selector; iter3 --full confirmation PASS).
- 360: pixel 0.01% (marquee rows 932-1048 masked by the reference), Δh 0, Clipped 0, content-diff clean, units PASS 33. Rounds 2 (iter2 --full confirmation).
- cap-probe PASS at 2560 (0/14). Header/footer crop bands 0.00% both widths.
- Live cascade trap: carousel side slides use the >=1024 rule (3rem, scale .9), declared after the >=1280 one. Solutions section is data-variant=cardsWithLogo (title 48/32).
- Motion: AOS (durations 200/400/600), feature-card + arrow + hero secondary hovers, carousel arrows/dots rotation (click probe) implemented; no autoplay; Lenis not implemented.
- New unit families: solution-card, feature-card, system-card, insight-col, doc-card, doc-tag; stat-card extended. Capture flags as index (AOS preload env, --main main).

## source-fidelity-gate — what-we-do-web-experience (2026-11-26)
- Solution archetype (7 "What we do" pages): stardust/prototypes/what-we-do-web-experience-proposed.html + what-we-do-web-experience.{css,js}, on canon.css/canon.js unchanged.
- Modules: hero V2, quotes grid (with glow pulse), services cards (SolutionsSection default), expert quote card, impact carousel (4 items), work-with-us cards.
- source-spec compare exit 0 at 1440 and 360 (after preserving source img width/height attrs and wrapping the hero so its bg node is detected).
- Gate: 1440 0.11% Δh 0, 360 0.10% Δh 0; Clipped 0; content-diff 0 red / 0 yellow; overflow ok; header/footer crops 0.00%; units 12/12; cap-probe PASS at 2560.
- Rounds: 2 per width (iter1 --full, iter2 post-motion pixel round). Capture flags: AOS reveal preload via NODE_OPTIONS, --main main, no consent/dismiss.
- Motion: AOS, header morph, carousel arrows/dots (no autoplay) implemented; hovers dead on live; Lenis not implemented.
- units.json: quote-card, work-card added; solution-card extended to this template.

## source-fidelity-gate — campaign-lavacon-2026 (2026-11-26)
- Campaign archetype (3 event/webinar pages): stardust/prototypes/campaign-lavacon-2026-proposed.html + campaign-lavacon-2026.{css,js} on canon.css/canon.js (unchanged).
- Own chrome: campaign header (logo + Adobe partner, sticky, white on scroll) and campaign footer ("STC Summit 2026" event card) — authored in the archetype CSS, not the site header/footer.
- Modules: hero with booking form (listbox selects, interim forms per D-02/A-2), problem cards (canon service-card), session text block, speakers/booth team cards, testimonials (4 s autoplay <768), impact carousel (3 items), closing prompt, contact form (D-01).
- source-spec compare exit 0 at 1440 and 360 (after preserving block-wrapper bg nodes, lazy carousel photos, checkbox font inherit).
- Gate: 1440 0.00% Δh 0, 360 0.00% Δh 0; Clipped 0; content-diff 0 red / 0 yellow; overflow ok; header/footer crops 0.00%; units 17/17; cap-probe PASS at 2560.
- Rounds 2 per width (iter1 --full 0.56% / 1.36%: speaker photo Image_1_04b7a4238e is an SVG served as .jpeg → stored as .svg; iter2 --full confirmation).
- Motion: AOS, header morph, carousel, listbox, testimonial autoplay implemented; glow/CTA hovers from canon; Lenis not implemented. Capture flags as index (AOS preload env, --main main, no consent/dismiss).
- units.json: leader-card, campaign-info-card, campaign-footer-row added; service-card extended to campaign.

## source-fidelity-gate — industries-bfsi (2026-11-26)
- Industry archetype (6 industry pages), prototype stardust/prototypes/industries-bfsi-proposed.html + industries-bfsi.css/.js on canon (unchanged).
- 1440: pixel 0.14%, Δh 0, Clipped 0, content-diff 0 red / 0 yellow, overflow ok, units PASS 10, chrome-parity pass (1 accepted), header/footer crops 0.00%. Rounds 2 (iter1 --full: gallery aria-label must follow orientation; iter2 --full confirmation PASS).
- 360: pixel 0.02%, Δh 0, Clipped 0, content-diff clean, units PASS 10, crops 0.00%. Rounds 1 (+ post-motion pixel confirmation).
- cap-probe PASS at 2560 (0/10). source-spec compare: 0 section deltas both widths (marquee-phase nodes only).
- Live traps: StackCards is a GSAP pin (3 x innerHeight spacer; section >=768, right panel <768) replicated with a JS pin + scroll-driven card y; OurExpert quote is a per-char opacity scrub (scrub 1.5); ClientBannerImageGallery is vertical only >=1024 and repeats the list 2x below 768; Tailwind sm is 300px on this site.
- Motion: AOS (200/400/600), hero video + gradient loops, hover glows/lift, carousel rotation, gallery marquee implemented; Lenis not implemented. New unit families industry-system-card / industry-service-card / industry-blog-card. Capture flags as index (AOS preload env, --main main).

## source-fidelity-gate — terms (2026-11-26)
- Archetype `terms` (page type static: terms, privacy, cookies) → stardust/prototypes/terms-proposed.html + terms.css; canon.css/canon.js imported unchanged.
- 1440: pixel 0.00%, Δh 0, Clipped 0, content-diff 0 red / 0 yellow (1 advisory: hidden MENU font fork, as earlier archetypes), visual-diff 0 flags, overflow ok, chrome-parity pass (1 accepted). Rounds 1 (iter1 --full).
- 360: pixel 0.00%, Δh 0, Clipped 0, content-diff clean, chrome-parity pass (2 accepted). Rounds 1 (iter1 --full).
- cap-probe PASS at 2560 (0/4). source-spec compare: 0 deltas, 0 nodes off at both widths. No repeated units.
- Module: live legal-page (ho-container + ho-spacing, min-h-screen) lifted in full incl. h3/ol/strong rules for privacy/cookies siblings.
- Motion: header scroll morph + link hover colour parity; Lenis not implemented. Post-motion pixel round skipped (prototype unchanged after iter1). Capture flags as index (AOS preload env, --main main).

## source-fidelity-gate — lets-talk (2026-11-26)
- Form archetype (contact page) https://hashouttech.com/lets-talk/ → stardust/prototypes/lets-talk-proposed.html (+ lets-talk.css/js on canon).
- 1440: 0.03% Δh 0, Clipped 0, content-diff 0🔴/0🟡 (2 advisory), units PASS 6; 360: 0.01% Δh 0, Clipped 0, 0🔴/0🟡, units PASS 4. Overflow ok both. cap-probe PASS at 2560. Chrome crops 0.00% header/footer at both widths.
- Rounds: 2 per width (iter1 --full, iter2 --full confirmation). 1440 iter1 unit FAIL was an over-broad origin selector (contactCard matched contactCardTop) — fixed in units.json.
- Capture flags: AOS reveal preload via NODE_OPTIONS on both sides; --main main; no consent/dismiss.
- Source quirk: the India address string carries U+2028 (forced break) — kept verbatim. Mobile world map is a separate image (mobile_view_b3b011a80c.png) → <picture>.
- Form: interim tier (D-01 / A-2), submit prevented, no backend. Motion: hovers/AOS/testimonial autoplay at parity; Lenis not implemented.
- Canon untouched; proposed: contact block + form controls, testimonials module, AOS delay 700.

## source-fidelity-gate — insights (2026-11-26)
- Listing archetype (/insights/), prototype stardust/prototypes/insights-proposed.html + insights.css on canon (unchanged).
- 1440: pixel 0.00%, Δh 0, Clipped 0, content-diff 0/0, units PASS, chrome parity pass (iter2 --full). 360: pixel 0.00%, Δh 0, Clipped 0, content-diff 0/0, units PASS (iter2 --full). cap-probe PASS at 2560.
- Rounds: 2 per width. iter1 1440 failed on the live hidden SearchBar (placeholder/aria-labels/icons) - authored hidden.
- Flags as index: AOS reveal preload on both sides, --main main, no consent/dismiss.
- Case-study cards (Strapi documentCards, D-05) and recommended articles (D-06) ship as captured; tabs/filters inert (filter click re-queries Strapi on live; A-4).
- Motion: btn hover lift+glow, blog card glow, filter hover, banner gradient loops implemented; Lenis not; filter click not (D-05).

## source-fidelity-gate — about (2026-11-26)
- Unique archetype `about` (https://hashouttech.com/about/) → stardust/prototypes/about-proposed.html + about.css (canon.css/canon.js unchanged; no archetype JS).
- 1440: pixel 0.00%, Δh 0, Clipped 0, content-diff 0/0, units PASS 8, chrome parity pass (iter2 --full). 360: pixel 0.00%, Δh 0, Clipped 0, content-diff 0/0, units PASS 8 (iter2 --full). cap-probe PASS at 2560 (0/8). Header/footer crops 0.00% both widths.
- iter1 (0.17% / 0.12%) fixes: hero description keeps the source's hidden U+2028 after "leaders " (drives the live wrap); Anon title span gets the live inline gradient text.
- source-spec compare: 0 section deltas at both widths (marquee-phase nodes only, as earlier archetypes).
- Stats row breaks to 2 columns below 640 px (measured 560/640; rule not in captured CSS). Map swaps to the mobile PNG below 768 (<picture>).
- Motion: AOS, hero video + glow, header scroll class, contact-card transform-only entrance implemented; leader/contact hovers dead on live; Lenis not implemented. motion-compare 7 parity, missing = class renames + lenis.
- units.json: leader-card and contact-card families now list page `about` (template `unique`). Capture flags as index (AOS preload env, --main main, no consent/dismiss).

## source-fidelity-gate — careers (2026-11-26)
- Unique archetype `careers` (https://hashouttech.com/careers/) → stardust/prototypes/careers-proposed.html + careers.css + careers.js (canon.css/canon.js unchanged).
- 1440: pixel 0.00%, Δh 0, Clipped 0, content-diff 0/0, units PASS 30, chrome parity pass (iter2 --full). 360: pixel 0.00%, Δh 0, Clipped 0, content-diff 0/0, units PASS 27 (iter2 --full). cap-probe PASS at 2560 (0/9).
- Rounds: 2 per width. iter1 1440 exit 2 on one yellow (Play button aria-label "Play video"), fixed. source-spec compare needed the source's hidden U+2028 in the India/Australia office addresses (drives the 1440 wrap).
- Open positions (D-04, Keka) ship as the 15 captured jobs; careers.js refreshes from the public Keka feed only when it differs (snapshot fallback).
- Motion: leaders prev/next scrollBy 350 px + disabled sync, gallery video modal (close button), AOS delays to 1400 implemented; card hovers dead on live; Lenis not implemented. motion-compare 4 parity, missing = class renames + lenis.
- units.json: job-card, culture-card added; team-card, contact-card, faq-item list page `careers`. Capture flags as index (AOS preload env, --main main, no consent/dismiss).

## migrate · plan — 11 archetypes placed, sibling renders queued (2026-11-26)
- Path A: the 11 gated archetypes rendered into stardust/migrated/ (rendered 11, refused 0); modules[] recorded per archetype from the prototypes' section block roots.
- Path A′: 49 siblings, rendered per template only after that template's archetype is live and gated on the preview origin (render units in stardust/migrate/progress.json; article and program split into clusters of ≤ 8).
- `unique` type: about and careers are their own archetypes; how-we-do and industries (no prototype) are decided in the `unique` render unit (fork the nearest gated archetype, source = hydrated capture).
- The `landing` sibling blog-demystifying-adobe-apos-s-edge-delivery-services forks index.

## rollout · A-inventory — 60-page roster, 11 archetypes to deliver (2026-11-26)
- Archetypes-only inventory: 11 pending (the gated archetypes), 49 content-pending siblings.
- DA coordinates: org aemcoder, site 39f437f2, ref main; live host main--39f437f2--aemcoder.aem.live.

## rollout · B-block — 48 distinct blocks, one conversion point each (2026-11-26)
- 73 module instances across the 11 archetypes → 48 conversions; most reused: impact ×4, contact-cards ×3, cta-card ×3, expert ×3, logo-marquee ×3, map-loc ×3.
- Shared blocks force an archetype order: a block converts on its plan page; later archetypes reuse it (stardust/rollout/plan.json).

## rollout · B2-dynamic — inventory verified, no new features (2026-11-26)
- Fresh detector pass (one page per type + home, 11 pages): 61 findings, 0 not already in the curated 64-row inventory (stardust/.work/dynamics/b2/_dynamics.json).
- dynamics-plan re-run with --target-origin (preview host, empty) and --migrated: 18/18 first-party API paths host-bound as expected (Next.js data routes), 10 already delivered by the capture. Curated stardust/dynamic-features.md unchanged; its listings contract (article meta: title, description, image, publication-date, template) rides every article deploy brief.

## rollout · C-deliver foundation — chrome, styles, fonts live; terms as shell page (2026-11-26)
- Foundation: styles/, fonts/ (captured Satoshi + Sometype Mono, Roboto removed), favicon, header/footer blocks fed by /nav and /footer (Robots noindex), scripts/aos.js, runtime-contract.json; lint incl. lint:breakpoints passes; content/ in .hlxignore.
- Shell page terms (static archetype) delivered: gate-all on preview 1440 0% Δh 0, 360 0% Δh 0, clipped 0, missing/hidden 0; crop-compare header/footer 0.00% both widths; chrome parity 0 deltas. Unit archetype-static recorded done with it.
- Foundation frozen (foundation-freeze.json). Open: 29 P2 trailing-slash links in /nav,/footer to re-localize once targets exist; Satoshi (Fontshare) licence to confirm before go-live; footer statement authored h2 (source h1) to keep one h1 per page.

## rollout · C-deliver archetype-article — blog post live, 0.00% at both widths (2026-11-26)
- blog-hero + blog-article blocks; body as default content; listings metadata emitted. Encoder for siblings: stardust/rollout/encoders/article.py.
- units.json blog-tag / blog-blockquote families gained the EDS selectors. Sibling what-zoomin-customers-need-to-know carries a <table>: needs a table block in its cluster.

## migrate · render article — 19 siblings rendered A′ (2026-11-26)
- 19/19 rendered as siblings of blog-why-your-tech-stack-needs-to-speak-two-language (one driver call), content-count 19/19; deviations: a table (what-zoomin…), inline body images (2 pages), CSS gaps (h4, h2 strong, body images) for the cluster's scoped rules.
- inventory.mjs --state groups each migrated sibling under its own slug; regroup by sidecar template is to be re-checked at C-final.

## rollout · C-deliver archetype-landing — home page live, 0.14% / 0.29% (2026-11-26)
- 13 blocks (hero replaces the boilerplate's, logo-marquee, capabilities, showcase, cases, industries, stats, services, text-cta, faq, blog-rail, cta-card, alert-strip); 38 images on DA media scope `home`.
- restoreAtDelivery delivered: hero cards rotate 10 s with hover pause; marquee 38.667 s desktop / 24 s < 768 px. Blog rail ships the 6 captured cards (D-06 interim), query-index fill behind the `index` variant.
- Residual: 360 Δh 10 px from an empty source paragraph DA cannot store.

## rollout · C-deliver cluster-landing — home-page duplicate URL delivered (2026-11-26)
- blog-demystifying-adobe-apos-s-edge-delivery-services: the source serves the home page at this literal `&apos;` URL; rendered A′ from index unchanged, live at /blog/demystifying-adobe-apos-s-edge-delivery-services, gate 0.09% / 0.26%. Redirect from the literal source path queued in stardust/redirects.tsv. Home blog-card links now point at the delivered blog paths.

## rollout · C-deliver cluster-article — 19/19 blog posts live (2026-11-26)
- All 19 siblings pass both widths (worst 0.04% at 1440, 0.06% at 360; Δh 0, clipped 0, missing/hidden 0). Variance probe: content-only deltas, no variants.
- New `table` block (what-zoomin…; one fix round for EDS's `<p>` in cells); blog-article gained h4 / h2 strong / body-image rules. 29 images on DA media scope `blog`.
- Delivered paths are lowercase: 9 source→delivered redirects appended to stardust/redirects.tsv (wired at D-site). `table` has no coverage/blocks.json row (blocks.mjs only knows modules[]): re-run blocks.mjs at C-final.

## rollout · C-deliver archetype-program — Adobe expertise reference page live, 0.51% / 0.71% (2026-11-26)
- 9 blocks (pg-hero, bonus, solutions, feature-grid, systems, impact, insights, expert, docs); logo-marquee gained a `gradient` variant (additive). All 4 restoreAtDelivery entries delivered. 28 images on DA scope `adobe-expertise` (one 428 KB SVG converted to 2x PNG).
- Extra prototype h1s authored as h2 at the same size; source's target-less DOWNLOAD / VIEW ALL buttons kept inert.
- Next: render + cluster for the 12 program siblings (resume from stardust/rollout/progress.json; units not done).

## migrate · render program — 12 siblings rendered A′ (2026-11-26)
- 12/12 rendered as siblings of adobe-expertise-aem-sites (units program-1, program-2), content-count 12/12; builder in stardust/.work/render-program/.
- 13 deviations: source sections without an archetype counterpart carried verbatim as `program-foreign` sections (ai-engineering AiCalculator/FeatureShowcase/TextCta; aem-guides FeatureCards; edge-delivery Gallery/StackCards; AJO testimonials; AEP services; case-study impact carousel on 5 pages). Decision: the case-study carousel is an `impact` variant (`cases`), not a new block; feature-cards and gallery are new blocks of cluster-program.

## rollout · C-deliver archetype-solution — What we do reference page live, 3.94% / 2.59% (2026-11-26)
- sol-hero, quotes, work converted; solutions gained `plain`, expert gained `speaks` (additive). 20 images on DA scope `what-we-do`. Gate on preview: 1440 3.94% Δh 0, 360 2.59% Δh 0, clipped 0, missing/hidden 0.
- Open: localize-links --check flags trailing-slash links in index, nav, footer and one blog page (foundation P2, re-localize at C-final).

## rollout · C-deliver archetype-industry — BFSI reference page live, 0.32% / 0.22% (2026-11-26)
- ind-hero, ind-about, stack converted; expert gained `reveal` (letter-by-letter scroll quote, additive). 36 images on DA scope `industries`. Gate on preview: 1440 0.32%, 360 0.22%, Δh 0, clipped 0, missing/hidden 0.
- restoreAtDelivery 6/6: hero video autoplay (source CDN, A-6), logo gallery 38.67 s / 44 s rates derived from logo count, pinned card stack, quote reveal, AOS 200/600 ms, glow loops.

## migrate · render solution — 6 siblings rendered A′ (2026-11-26)
- what-we-do, e-commerce, personalisation-at-scale, tech-docs, b2b-b2c, run-and-operate rendered as siblings of what-we-do-web-experience; content-count 6/6. Builder in stardust/.work/render-solution/ (reuses the program builder's helpers; self-test reproduces the archetype main exactly).
- 1 deviation: what-we-do carries the index CTA cards (Let's Talk / Explore Careers) verbatim → existing `cta-card` block; it has no impact carousel. Variant `expert--body-title` on personalisation-at-scale (empty heading, title as `<p>`). Repeat-group counts identical to the archetype on every page (5 quotes, 3 solution cards, 4 impact, 4 work).

## migrate · render solution — 6 siblings rendered A′ (2026-11-26)
- 6/6 rendered as siblings of what-we-do-web-experience, content-count 6/6; builder stardust/.work/render-solution/. One deviation: what-we-do closes with the home page's cta-card pair instead of the impact carousel. Variant for the cluster: `expert` title from a `<p>` on personalisation-at-scale.

## migrate · render industry — 5 siblings rendered A′ (2026-11-26)
- 5/5 rendered as siblings of industries-bfsi, content-count 5/5, 0 deviations; builder stardust/.work/render-industry/. Variants: health `blog-rail--no-more`, health + manufacturing `expert-card--logo`; health stack has 4 cards (decision).

## rollout · C-deliver archetype-listing — Insights page live, 0.00% / 0.08% (2026-11-26)
- listing-tabs, listing-banner converted; docs and blog-rail gained `listing` variants (additive). Banner glow loops delivered. Gate on preview: 1440 0.00%, 360 0.08%, Δh 0, clipped 0, missing/hidden 0.
- D-05: case-study cards ship as authored rows; tab/filter active state as live, filters show cards by tag (live re-queries its CMS — interim per D-05). D-06: recommended articles authored, linking to the live blog leaves.
- Open: `npm run lint` error in blocks/ind-about/ind-about.js (industry unit) — sent back to that unit.

## rollout · C-deliver cluster-industry — 5/5 industry pages live (2026-11-26)
- All 5 siblings pass pixel/height/clipped/content at both widths (worst 0.38% at 1440, 0.48% at 360; Δh ≤ 1 px). Encoder stardust/rollout/encoders/industry.py; variants blog-rail--no-more, expert-card--logo; 59 images on DA scope `industries`.
- Residual (accepted by coordinator): the repeated-unit row is waived in overrides.json for these pages — the live cards are scroll-revealed and unit-geometry measures unscrolled, so the source side has nothing to measure (re-running bfsi fresh fails the same way). Re-check at gate-all with scroll priming.

## rollout · C-deliver cluster-solution — 6/6 What we do pages live (2026-11-26)
- All 6 siblings pass both widths (1440 3.80–4.57%, 360 2.18–2.95%; Δh 0 except what-we-do 34 px at 360, within bound). Encoder stardust/.work/cluster-solution/encode.py; expert `body-title` variant on personalisation-at-scale.
- Unit-geometry: the live side's cards are scroll-revealed; re-measured with the reveal and `extend` decisions recorded. Run later gate-all with the aos-reveal preload (NODE_OPTIONS import of stardust/.work/extract/aos-reveal-preload.mjs).

## rollout · C-deliver cluster-program — 12/12 Adobe expertise pages live (2026-11-26)
- All 12 published; pixel worst 2.43% at 1440 and 1.94% at 360, Δh ≤ 19 / 32 px, clipped 0, missing/hidden 0. New blocks feature-cards, gallery, testimonials (planned for campaign — that unit now reuses it); impact `cases` variant; AI checker widget (D-03, needs A-3 CORS).
- Open: gate-all rows FAIL on the units check only — units.json `stat-card` / `solution-card` find no live match on siblings; ai-engineering and aem-guides have no stats section. Fix the selectors (or per-page not-required) and re-gate before gate-all. feature-cards and gallery lack coverage/blocks.json rows (blocks.mjs re-run at C-final).

## migrate · render static — 2 siblings rendered A′ (2026-11-26)
- privacy + cookies rendered as siblings of terms (legal-page), content-count 2/2, 0 deviations, 0 variants; builder stardust/.work/render-static/ (selftest reproduces terms-proposed.html byte-identical).
- Measured deltas carried verbatim, recorded as decisions: privacy lede p before first h2 + br address block, no lists; cookies strong lead-ins + 5 external links (target/rel kept). Live sibling-variance 1440: count/height only, styles identical.

## rollout · C-deliver cluster-static — 2/2 legal pages live, 0.00% / 0.00% (2026-11-26)
- privacy + cookies delivered via stardust/rollout/encoders/static.py, block legal-page variant `lede`; deploy-batch 2 ok, published; gate-all preview 1440 0% / 360 0%, Δh 0, clipped 0, MISSING/HIDDEN 0; content-fidelity declared per page.

## rollout · C-deliver cluster-static — Privacy and Cookies live, 0.00% / 0.00% (2026-11-26)
- privacy, cookies rendered A′ from terms (stardust/.work/render-static/), encoded by stardust/rollout/encoders/static.py (reproduces terms exactly); legal-page gained an additive `lede` variant. Published; gate on preview 0.00% both widths, Δh 0, clipped 0, missing/hidden 0.
- Open: cookies' 5 external links lose target/rel (DA content does not carry them). `npm run lint` fails on blocks/listing-tabs/listing-tabs.css (breakpoint rule) — fix at C-final.

## rollout · C-deliver archetype-campaign — LavaCon 2026 page live, 0.01% / 0.85% (2026-11-26)
- camp-hero, text-block, contact-us converted, plus camp-header / camp-footer: the campaign page has its own chrome, so Nav/Footer metadata point at an empty path and the campaign chrome is authored as first/last blocks (foundation request filed). Variants: services no-icon, feature-grid compact, leaders speakers. Forms interim per D-01/D-02 (form-endpoint metadata switches to a real POST).
- Residual 360: Δh −24 px from the reused testimonials block (5 s rotation, no progress bar vs live 4 s with bar) — within bar. units.json footer selectors hand-edited to the new class names. Encoder stardust/rollout/encoders/campaign.py.

## migrate · render campaign — 2 siblings rendered A′ (2026-11-26)
- webinar-pratheep-arun-raj, stc-india-summit-2026 rendered as siblings of campaign-lavacon-2026; content-count 2/2; builder stardust/.work/render-campaign/ (selftest reproduces the archetype exactly). 1 deviation: stc closing registration banner carried as `campaign-foreign` (adds a second h1, as live). Variants camp-hero--no-desc, text-block--left/--no-bg, consent title-only.

## rollout · C-deliver archetype-unique — About and Careers live, worst 2.48% / 1.79% (2026-11-26)
- about 0% / 0.3%, careers 2.48% / 1.79%, Δh 0, clipped 0, missing/hidden 0, units 0 off. Blocks vb-hero, ab-matrix, arch, leaders, map-loc, contact-cards, car-hero, car-gallery, team (opt-in `nav` variant), culture, jobs (live Keka feed, 15 authored rows fallback). Additive: logo-marquee gradient shadow, faq no-kicker.
- Open for C-final: cluster-program's `Image_1_04b7a4238e` on DA scope `adobe-expertise` is an SVG-wrapped photo under a .jpeg name — likely broken on those pages; re-upload the extracted PNG. Residual: hover pill on careers cards 6–7; Lenis smooth scroll not implemented (site-wide).

## migrate · render unique — How we do and Industries rendered A′ of careers (2026-11-26)
- Both fork `careers` (same hero banner); builder stardust/.work/render-unique/ (selftest 782/782 elements). content-count 2/2. 2 deviations: how-we-do methodology rows and industries "Strategy and Solutions" cards carried verbatim → new blocks `methodology`, `strategy` at cluster-unique. Variants to build: car-hero--v3, car-hero--no-desc, blog-rail--no-more; services with 6 cards (decision).

## rollout · C-deliver archetype-form — Let's Talk page live, 0.24% / 0.07% (2026-11-26)
- /lets-talk delivered with reused blocks only (contact-us, team, map-loc, contact-cards, testimonials, cta-card); additive variants: contact-us `regions` (dark region labels), testimonials `progress` (live 4 s interval with filling progress bar), contact-cards `sales` (address cap on the p so it shrinks with the title < 1024 px; email link as its own row). Media reused from DA scopes campaign / careers / home (no uploads).
- Gate on preview: 1440 0.24% Δh 1, 360 0.07% Δh 1, clipped 0, MISSING/HIDDEN 0, units off 0 (round 2 at both widths: contact-card email/address geometry). No restoreAtDelivery entries recorded for this archetype; testimonial autoplay + progress verified on the preview. Form interim per D-01 (form-endpoint metadata).

## rollout · C-deliver archetype-form — Let's talk page live, 0.24% / 0.07% (2026-11-26)
- All six blocks reused; additive variants contact-us `regions`, testimonials `progress` (4 s autoplay with progress bar, as live), contact-cards `sales`. Gate on preview round 2: Δh 1, clipped 0, missing/hidden 0, units 0 off. Form interim per D-01.

## rollout · C-final prep — lint green, broken CDP photo replaced (2026-11-26)
- listing-tabs filter width made mobile-first (same widths); `npm run lint` passes in full.
- `Image_1_04b7a4238e` (SVG bytes served as jpeg) replaced with the extracted PNG on /adobe-expertise/real-time-cdp and /aem-expertise/aem-real-time-cdp; both republished, image loads on preview and live.

## rollout · C-deliver cluster-campaign — webinar and STC summit pages live (2026-11-26)
- webinar 0.02% / 0.58%, stc 0.02% / 0.31%, Δh 0, clipped 0, missing/hidden 0. stc closing banner reuses `hero` (title as h2, one h1 kept). text-block gained left / no-bg / trailing-gap variants; lavacon re-gated unchanged.
- Residual: 1440 units row waived in gates/all-1440/overrides.json (live leader cards scroll-revealed; passes with the reveal preload, stardust/.work/cluster-campaign/units-refresh.sh); accept-residual recorded after 4 rounds.

## rollout · C-deliver cluster-unique — How we do and Industries live (2026-11-26)
- how-we-do 2.11% / 1.69%, industries 0.17% / 0.16%, Δh 0, clipped 0, missing/hidden 0. New blocks methodology, strategy; car-hero `v3` variant. Encoder stardust/rollout/encoders/unique.py. units.json: careers/about families listed per page.
- Open for C-final: units row waived (scroll-revealed cards) in gates/all-{1440,360}/overrides.json; methodology/strategy (and feature-cards, gallery) need coverage/blocks.json rows; gate-evidence sign-off rows missing; possible trailing-slash delivery-lint P1 on /industries/.

## rollout · C-deliver gate-all-1440 — 60/60 on the published origin (2026-11-26)
- Exit 0 on main--39f437f2--aemcoder.aem.live; worst pixel 4.63% (what-we-do); no pixel/height/clip/content/font failures. Fixes: run-and-operate re-captured (one-off undecorated capture), methodology h2 row height (ecbf44c).
- 21 pages pass with the `units` row waived (scroll-revealed cards), each confirmed off 0 under the reveal preload (evidence gates/all-1440/<slug>/units-aos-reveal.json); 22 pages have no unit family. For 360: confirm the same waivers with stardust/.work/gate-all-1440/probes/units-aos.sh 360.

## rollout · C-deliver gate-all-360 — 60/60 on the published origin (2026-11-26)
- Exit 0 on main--39f437f2--aemcoder.aem.live at 360; pixel 60/60, height/clip/content 0 failures; worst row ai-engineering 9.26% Δh -32 (within bar). No fixes needed.
- 19 pages pass with the `units` row waived (12 program, 5 industry, how-we-do, industries): each confirmed under the reveal preload at 360 (off 0 / hidden 0 / missing 0; selector errors only on 0/0 template-wide families), evidence gates/all-360/<slug>/units-aos-reveal.json. Next unit: gate-all-wide (report), then C-final.

## rollout · C-deliver final — 60/60 gated at 1440, 360 and 2560 (2026-11-26)
- foundation-freeze check: unchanged (19 files). Foundation request queue: one line (campaign chrome) — already shipped as in-page camp-header/camp-footer blocks and gated (1440 0.01%, 360 0.85%); no frozen-file change applied, so no archetype re-gate was needed.
- gate-all-wide (report, 2560, `--no-probes`: pixel + height only — the probes ran ~4 min/page at this width): 0 pages over 10% or off in height; worst what-we-do 4.45%. aem-real-time-cdp's first capture had unloaded web fonts (11.02%, Δh 3573) — re-shot with --recapture-eds: 3.97%, Δh 0.
- update-coverage --gate all-1440 and all-360: 60/60 rows matched, delivery.gate.pass true on every row. Next: D-site (redirects sheet must cover the 39 trailing-slash / mixed-case source paths that 404 on .aem.live today).

## rollout · D-site — redirects wired, served sitemap 60 = expected 60 (2026-11-26)
- Redirects sheet `/redirects.json` (65 rows: every trailing-slash and mixed-case source path → its delivered lowercase, slash-less URL) PUT, previewed and published; all 65 answer 200 at the delivered URL on .aem.live. 4 rows (the `%20` and `&apos;` source paths) never reach the sheet on EDS — listed in stardust/rollout/redirects-cdn.tsv for a CDN rule at go-live.
- assemble.mjs / da-library.mjs read coverage `path` (the source key) where the delivered URL was meant: project-copy fix — `publicUrl()` returns the deployedUrl pathname when set. Served sitemap 60 = assembled 60, no chrome entries (nav/footer carry robots noindex). `/` 200 on .aem.page.
- da-library: 56 blocks (86 variants), 37 templates published to the DA library; library config tab written.

## rollout · D2-dynamic — query index live, 19/19 parity checks pass (2026-11-26)
- helix-query.yaml committed and pushed; 60 pages re-published live; /query-index.json total 60 (21 blog rows, 20 dated) — blog-rail index top-up now has its data (A-5 still off by default).
- stardust/dynamics/parity.json: 13 features, 19 replayable checks; dynamics-check on .aem.live: all PASS (Keka jobs feed, case cards, blog rails, carousels, AOS, header, hero videos playing, tags gated, no page errors on 11 archetypes).
- Interim rows awaiting owner decisions (recorded, not blockers): A-2 form endpoint (contact + campaign forms show "no backend connected"), A-3 AI checker CORS, A-4 Strapi, A-5 blog rail ordering, A-6 video hosting, A-1 tags.

## rollout · E-full-site — 60/60 verified, 37/37 template render checks pass (2026-11-26)
- verify.mjs --all on .aem.live: 60/60 verified (gate pass on every row). Project-copy fixes: known-path set includes each page's delivered URL (lowercased blog paths read as broken), and a served code file (/widgets/ai-pulse-checker.html, the widget auto-block's link) is not a page link.
- One real broken link: home (and the blog page that serves the home copy) linked /industries/manufacturing-sector/ — a source URL outside the 60-page plan that serves home content on the source. Repointed to the source URL (scope extension, E2 rule) and the two pages re-published.
- Headless render check (first page of each of 37 template ids): body.appear, sections > 0, 0 page errors, 0 broken images, hero videos playing on /about and industry pages — 37/37 PASS (stardust/rollout/render-check.json).

## rollout · E2-link-audit — 47 internal targets all 200, 1 scope link repointed (2026-11-26)
- localize-links: 15 absolute source-host links localized (gold-partner blog) + 166 internal hrefs normalized (trailing slash dropped) across 25 documents incl. nav/footer; `--check` PASS; 25 documents re-published live (nav/footer keep robots noindex).
- href audit on .aem.live: 47 unique internal targets over 60 pages + nav + footer, 0 non-200 (stardust/rollout/link-audit.json). Decision in direction.md: /industries/manufacturing-sector/ (outside plan) stays absolute to the source.

## rollout · F-optimize — gate passes, 0 open P1 (2026-11-26)
- optimize.mjs --all on .aem.live: open P1 0 · P2 60 · P3 1; 14 source-parity findings informational (shared titles, long titles — the source's own).
- The 60 open P2 are one finding: no JSON-LD. The source emits a schema.org WebPage / BlogPosting block on every page and the delivered pages dropped it — a content-preservation gap, restored in G-aem from the captures.

## rollout · G-aem — source JSON-LD restored on 60 pages, health 100/100 (2026-11-26)
- autofix-aem dry-run: the only open check (eds-jsonld) is manual. Restored the source's schema.org JSON-LD verbatim from each capture as a `JSON-LD` metadata row (the pipeline emits it as `<script type="application/ld+json">`), 60 pages re-published live.
- Re-run: verify 60/60 verified; optimize open P1 0 · P2 0 · P3 0, health 100/100. One duplicate-description finding (home vs the `&apos;` blog URL that serves the home copy on the source) accepted as source behaviour.

## rollout · H-report — 60/60 verified, health 100, parity 19/19 (2026-11-26)
- stardust/rollout/report.md: summary block, site assembly, dynamic parity with the six owner decisions. stardust/learnings.md: 3 entries (coverage path vs delivered URL, JSON-LD dropped, widget link false failure).

## rollout · I-dashboard — dashboard written, done-check clean (2026-11-26)
- Header contract re-compared on the published origin (chrome-explore of main--39f437f2--aemcoder.aem.live at 360 and 1440 vs the source contract, profile replica): 0 errors, 0 warnings — stardust/chrome/header-parity.json (the prototype-stage verdict kept in .work).
- da-library re-run after the G-aem content edits; done-check reads the delivered URL for the library comparison (project-copy fix, same class as the D-site learning).
- dashboard: 60 identified · 60 prototyped · 60 deployed · 60 optimised.
- Runner done-check: pages_not_live:2 — the `%20` and `&apos;` source keys, which EDS 404s before any redirects-sheet row is read (re-tested with the rows in the sheet: still 404; rows removed again). Their coverage `path` now holds the delivered URL (the source URL stays in `source.sourceUrl`); both pages answer 200 at /blog/cloud-vs-on-premise-aem-20guides-… and /blog/demystifying-adobe-apos-s-edge-delivery-services. The source paths stay listed for a CDN rule in stardust/rollout/redirects-cdn.tsv.

## replica · handoff — 60 pages delivered and live, run complete (2026-11-26)
- 60/60 pages live on main--39f437f2--aemcoder.aem.live, published-origin gate 60/60 at 1440 and 360, verify 60/60, optimize health 100 with 0 open findings, dynamic parity 19/19, header parity on the live host 0 errors, DA library published. Runner done-check: complete, 0 gaps.
- Open for the site owner (interim tiers shipped): A-1 tags, A-2 form endpoint, A-3 AI checker CORS, A-4 Strapi, A-5 blog rail ordering, A-6 video hosting; 4 CDN redirect rules at go-live (stardust/rollout/redirects-cdn.tsv).
