<!-- stardust:provenance
  writtenBy:        stardust:extract
  writtenAt:        2026-11-26T11:20:00Z
  readArtifacts:
    - stardust/current/pages/index.json
    - stardust/current/pages/about.json
    - stardust/current/pages/*.json (60 live captures)
    - stardust/current/_crawl-log.json
    - stardust/current/_brand-extraction.json
  synthesizedInputs: []
  stardustVersion:  0.46.8
-->

# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

_provenance: inferred — basis: hero/lede copy, CTA labels ("TALK TO AN EXPERT", "Schedule a Call", "DOWNLOAD DOCUMENT") and per-industry/per-product page set.

Enterprise marketing and technology leaders running (or evaluating) Adobe Experience Cloud: digital-experience owners, documentation/content-ops leads (AEM Guides, DITA), data and martech teams (AEP, Real-Time CDP, CJA, AJO, Target, Analytics). Secondary: event and webinar attendees (campaign pages for LavaCon 2026, STC India Summit 2026, a webinar) and job candidates (careers, Keka-hosted job listings).

## Product Purpose

Marketing site for Hashout Technologies, an Adobe Solution Partner (Gold tier in the Adobe Digital Experience Partner Program, "Partner since 2017"). The site exists to generate enterprise leads for AEM and Adobe Experience Cloud implementation, run-and-operate and AI-first engineering work. Success is a booked conversation: every page ends in "Talk to an expert", "Schedule a Call" or a contact form.

## Positioning

"AI-first" Adobe delivery: "We understand enterprise complexity. Then we deliver, AI-first." Claims a neighbouring partner could not copy verbatim: India's first BFSI AEM Edge Delivery Services implementation, four Cloud Software Group sites on EDS in six weeks, 94 % page-load reduction for Motilal Oswal, 200+ implementations, 100 % client retention, 75+ Adobe-certified experts (home; the about page says 60+), 16-hour coverage across 5 time zones (US, India, Australia).

## Capabilities and Constraints

- Service lines (What We Do): Web Experience, Commerce Experience, Technical Documentation, Run and Operate, Personalization at Scale, B2B & B2C Campaigns, Marketing Automation.
- Adobe Expertise: AEM Sites, AEM Assets, AEM Forms, AEM Guides, AEM Edge Delivery Services, Adobe Experience Platform, Real-Time CDP, Customer Journey Analytics, Adobe Target, Adobe Journey Optimizer, Adobe Analytics.
- Industries: BFSI, Healthcare, High-Tech, Higher-Ed, Manufacturing, Retail & e-Commerce.
- Current platform: Next.js (SSG, `__NEXT_DATA__` + `_next/data` prefetch on all 60 pages) fed by a Strapi CMS (media on `*.media.strapiapp.com`, client-side Strapi GraphQL on 11 pages for case-study cards); forms are Netlify-style (`bot-field` honeypot) on lets-talk and the 3 campaign pages; an AI-readiness URL checker on ai-engineering; careers jobs from the Keka embed API; GA4/GTM, ContentSquare and LinkedIn Insight (campaign pages only).
- Terminology: "Adobe Expertise", "Our Impact", "Customer Success", "Our Expert Speaks", "How you work with us", "Agentic AI".

## Brand Commitments

- Register: `brand` (marketing/lead-gen site; no authentication; hero + social proof + CTA above the fold on every template).
- Name and wordmark: "HASHOUT", heavy italic black wordmark (SVG served from Strapi media).
- Personality observed: confident, enterprise-technical, outcome-led (numbers in headlines), light and airy with a purple-to-coral gradient accent.
- Partner marks that must stay: Adobe Solution Partner Gold badge, ISO and AICPA SOC seals in the footer.
- Observed anti-references: no dark-mode-first pages, no stock "handshake" corporate look on product pages (abstract gradient silk and bar-code strips instead).

## Evidence on Hand

- 60 live page captures: `stardust/current/pages/<slug>.json` + rendered DOM `<slug>.html`; full-page screenshots `stardust/current/assets/screenshots/`.
- 166 media files (logos, client logos, team portraits, 7 hero/background MP4 videos) under `stardust/current/assets/media/` with `_manifest.json` (URL → local path).
- Fonts: Satoshi Variable (400/500/700 woff2) and Sometype Mono (400/500/700 ttf) under `stardust/current/assets/fonts/`.
- Case studies named on site: Motilal Oswal, Swinburne University, Citrix, Straumann, Cloud Software Group. Testimonials in the "Our Impact" carousel (21 pages).
- 20 blog articles (2020–2026), authors Shivanand Yeurkar, Shankar Krishnan, Isaac Thianaraj, Aravind Anand, Vandana, Hashout Staff.
- Absent: no favicon was served (no `link[rel=icon]`, `/favicon.ico` unreachable); no site search; no pricing.

## Product Principles

_provenance: inferred — basis: recurring section order across templates.

1. Lead with outcomes and numbers, then explain the capability.
2. Every page closes on a human contact path (expert card, Let's Talk / Explore Careers duo, contact form).
3. One connected practice: services, Adobe products and industries cross-link through shared modules (Our Impact, Customer Success, services grid).
4. Proof over claims: client logos, case-study downloads and named testimonials recur site-wide.

## Accessibility & Inclusion

No product-specific requirement observed. Notable for migration: content reveals are driven by AOS (animate-on-scroll, `data-aos`) and the source does not appear to honour `prefers-reduced-motion` for them.
