# Dynamics parity check — https://main--39f437f2--aemcoder.aem.live — 2026-11-26T22:23:22.463Z

Replayed 20 checks over 13 features · pass 20 · fail 0. Flows, not presence.

| feature | class | status | check | result | detail | third-party requests |
|---|---|---|---|---|---|---|
| contact form | F | interim | dom-count | PASS | 3 × form.contact-form [name=email], form.contact-form [name=message], form.contact-form [name=bot-field] (min 3) |  |
| campaign contact form with custom selects | F | interim | dom-count | PASS | 2 × form.camp-form .camp-select-button (min 2) |  |
| AI readiness URL checker | F | interim | dom-count | PASS | 1 × form.ai-pulse-form input[name=url] (min 1) |  |
| open positions from Keka | A | done | fetch-json | PASS | 200 · 15 rows |  |
| open positions from Keka | A | done | dom-count | PASS | 15 × .jobs .job-card (min 1) | hashout.keka.com:200×1 |
| case-study cards (Strapi snapshot) | L | interim | dom-count | PASS | 4 × .docs .doc-card (min 4) |  |
| case-study cards (Strapi snapshot) | L | interim | dom-count | PASS | 4 × .docs .doc-card (min 4) |  |
| dated blog-card rails | L | interim | fetch-json | PASS | 200 · 60 rows · keys columns,data,offset,limit,total,:type |  |
| dated blog-card rails | L | interim | dom-count | PASS | 6 × .blog-rail .blog-card (min 6) |  |
| dated blog-card rails | L | interim | dom-count | PASS | 3 × .blog-rail .blog-card (min 3) | favorable-car-4949e1f525.media.strapiapp.com:206×1 |
| dated blog-card rails | L | interim | dom-count | PASS | 3 × .blog-rail .blog-card (min 3) |  |
| undated editorial card grids | L | done | dom-count | PASS | 6 × .industries .industries-card (min 6) |  |
| card carousels / sliders | M | done | dom-count | PASS | 4 × .showcase .showcase-slide (min 4) |  |
| card carousels / sliders | M | done | dom-count | PASS | 1 × .impact .impact-track (min 1) | favorable-car-4949e1f525.media.strapiapp.com:206×1 |
| AOS scroll reveal | M | done | dom-count | PASS | 3 × [data-aos].aos-animate (min 1) |  |
| header menus / mobile drawer | M | done | dom-count | PASS | 30 × header nav a (min 5) |  |
| autoplay muted loop hero videos | V | interim | video-plays | PASS | iframe/video: false · video playing (Δt 0.81s) | favorable-car-4949e1f525.media.strapiapp.com:206×1 |
| autoplay muted loop hero videos | V | interim | video-plays | PASS | iframe/video: false · video playing (Δt 0.81s) | favorable-car-4949e1f525.media.strapiapp.com:206×1 |
| GTM/GA4, ContentSquare, LinkedIn Insight | T | scaffolded-awaiting-owner | consent-gate | PASS | no request to 6 gated host pattern(s) before consent |  |
| no runtime errors on the archetypes | M | done | no-page-errors | PASS | none on 11 page(s) |  |

## Features without checks
