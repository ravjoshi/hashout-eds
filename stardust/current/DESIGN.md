---
name: Hashout Technologies
description: AI-first Adobe Solution Partner (Gold) — current-state design system, descriptive
colors:
  void: "#161616"
  ink: "#000000"
  navy: "#0a142f"
  paper: "#ffffff"
  light-blue: "#f4f9ff"
  chip-blue: "#e2edff"
  fiery: "#f0481d"
  lavender: "#9f54e3"
  electric-eel: "#92b9f6"
  border: "#e5e7eb"
  text-muted: "#777777"
typography:
  display:
    fontFamily: "Satoshi Variable, Satoshi Fallback, system-ui, -apple-system, sans-serif"
    fontSize: "80px"
    fontWeight: 500
    lineHeight: "88px"
    letterSpacing: "-0.8px"
  headline:
    fontFamily: "Satoshi Variable, Satoshi Fallback, system-ui, -apple-system, sans-serif"
    fontSize: "54px"
    fontWeight: 500
    lineHeight: 1.2
    letterSpacing: "normal"
  title:
    fontFamily: "Satoshi Variable, Satoshi Fallback, system-ui, -apple-system, sans-serif"
    fontSize: "32px"
    fontWeight: 500
    lineHeight: 1.2
  subtitle:
    fontFamily: "Satoshi Variable, Satoshi Fallback, system-ui, -apple-system, sans-serif"
    fontSize: "20px"
    fontWeight: 700
  body:
    fontFamily: "Satoshi Variable, Satoshi Fallback, system-ui, -apple-system, sans-serif"
    fontSize: "16px"
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: "Sometype Mono, Sometype Mono Fallback, SF Mono, Consolas, monospace"
    fontSize: "16px"
    fontWeight: 400
rounded:
  sm: "12px"
  md: "16px"
  lg: "24px"
  xl: "28px"
  pill: "9999px"
spacing:
  container: "73.125rem"
components:
  button-primary:
    backgroundColor: "{colors.void}"
    textColor: "{colors.paper}"
    rounded: "{rounded.md}"
    padding: "12px 20px"
    typography: "{typography.label}"
  button-pill:
    backgroundColor: "{colors.void}"
    textColor: "{colors.paper}"
    rounded: "200px"
    padding: "0px 24px"
  button-secondary:
    backgroundColor: "transparent"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
    padding: "16px 24px"
  button-secondary-hover:
    backgroundColor: "{colors.light-blue}"
  chip:
    backgroundColor: "{colors.light-blue}"
    textColor: "{colors.ink}"
    rounded: "14px"
    padding: "14px"
  card:
    backgroundColor: "{colors.paper}"
    rounded: "{rounded.lg}"
    padding: "24px"
---

<!-- stardust:provenance
  writtenBy:        stardust:extract
  writtenAt:        2026-11-26T11:40:00Z
  readArtifacts:
    - stardust/current/_brand-extraction.json
    - stardust/current/_computed-styles.json (60 pages x 1440/360)
    - stardust/current/pages/index.json (customProps)
  synthesizedInputs: []
  stardustVersion:  0.46.8
-->

# Design System: Hashout Technologies (current state)

Descriptive snapshot of the live hashouttech.com, as captured. Not a target.

## Overview

A light, airy enterprise marketing system. Pages sit on white and pale-blue grounds (#ffffff, #f4f9ff, #e2edff), set in Satoshi Variable with large weight-500 headlines. The one signature move is a multi-stop gradient: fiery #f0481d → lavender #9f54e3 → electric-eel #92b9f6 → #e2edff. It appears as gradient text in headline emphasis ("Then we deliver, AI-first."), blurred lavender/coral glows behind sections (`--poly-gradient` with `blur(45px)`), the rounded gradient hero card on product pages, and the vertical "bar-code" strip under the light heroes. Dark surfaces are rare: the case-study stats band and the gradient hero cards. Blocks are revealed on scroll by AOS. Built with Next.js, Tailwind utilities and CSS modules, on Strapi content.

## Colors

- **Void #161616**: primary CTA fill (TALK TO AN EXPERT, SCHEDULE A CALL), headings. Token `--color-secondary` / `--dark-void`.
- **Ink #000000**: dominant text colour (census weight 7617).
- **Navy #0a142f**: card and body text on several modules.
- **Paper #ffffff**, **Light Blue #f4f9ff** and **Chip Blue #e2edff**: page, section and chip grounds. Light Blue is clustered with white in the census (ΔE<5) but authored as `--color-light-blue`.
- **Fiery #f0481d**: the only flat accent. Used for the announcement bar, links, the 12 % tint `#f0481d1f`, and as the first gradient stop.
- **Lavender #9f54e3** and **Electric Eel #92b9f6**: gradient stops only, never flat fills.
- **Border #e5e7eb** and **Muted #777777**: hairlines and secondary text.
- Recorded gradient tokens: `--poly-gradient`, `--glow-gradient`, `--banner-gradient`, `--brand-highlight-gradient`, `--card-glow-gradient` and `--gradient-marquee-vertical`. Values are in DESIGN.json `extensions.gradients`.

## Typography

- **Satoshi Variable** (self-hosted woff2, weights 400, 500 and 700) for headings and body. The census found it on 4521 of 4602 text nodes.
- **Sometype Mono** (ttf, weights 400, 500 and 700) for uppercase CTA and eyebrow labels.
- Heading levels: h1 80px/88px at weight 500 with -0.8px tracking; h2 54px/1.2 at 500; h3 32px at 500 (28px inside cards); h4 20px at 700. Body text is 16–20px at weight 400.
- Scale audit: **ad-hoc**. Ratios run 80→54→32→20 (1.48, 1.69, 1.60), so no modular scale.
- At 360px the census was recorded per page (`_computed-styles.json` `pages[url]["360"]`).

## Layout

- Container: measured content cap **1210px** (cap-probe at 2560 on 13 archetypes; shell fluid). `:root --container-width: 73.125rem` (1170px) plus gutters on `.ho-container`. Caps and the cap register (one 1712px module on aem-sites, one 427px heading cap on industries) are in DESIGN.json `extensions.breakpoints`.
- Pages are stacks of Strapi "block-wrapper" sections. Each is a CSS-module component (HeroBanner, CarouselSlider, InsightCards and so on), cataloged in `extensions.modules[]`.
- Header: white bar with the HASHOUT inline-SVG wordmark on the left, a centred mega-nav (What We Do, Adobe Expertise, AI Engineering, Industries, Company, Insights, Careers) and a void "TALK TO AN EXPERT" button on the right. Campaign pages use a reduced header: the logo plus the Adobe partner badge.
- Footer: a large rounded light panel carrying the tagline "Your digital partner for Exceptional Experiences today, tomorrow, always". Below it sit four link columns and a gradient-wash bottom row with the partner badge, legal links, social icons and ISO/SOC seals.

## Elevation & Depth

Three shadows carry nearly all depth:
- `0 4px 6px -1px rgba(0,0,0,.1), 0 2px 4px -1px rgba(0,0,0,.06)` (cards, 932 uses)
- `0 1px 3px rgba(0,0,0,.1), 0 1px 2px -1px rgba(0,0,0,.1)` (small cards and chips)
- `0 0 10px rgba(0,0,0,.05)` (soft halo, `--color-box-shadow`)

Depth also comes from translucent white overlays (`rgba(255,255,255,.7)`, `.2`), glass backgrounds (`impact_glass_bg.svg`, `bg-grad-and-glass.webp`) and blurred gradient glows.

## Shapes

- Radius vocabulary: 12px is the mode (1691), followed by 16px (1053) and 24px (963), with 20, 28 and 36px also present.
- Pills are 9999px, or 200px on "Schedule a call". Large hero/footer panels use 80px or 24px top-only corners.
- Media is rounded at 24px. Avatars are circular (50%).

## Components

- **Buttons**: primary void at 16px radius with 12px 20px padding; secondary outline (1px black, which hovers to #f4f9ff); ghost-on-dark (1px rgba(255,255,255,.5), which hovers to a 10 % white fill); light-blue chips.
- **Cards**: white, 24px radius, 24px padding, the card-md shadow. Industry tiles add a 1px #b0ccef border.
- **Recurring modules** (38 candidates):
  - "Our Impact" testimonial carousel (21 pages)
  - client logo strip (16)
  - "By the Numbers" stats matrix (13)
  - insight cards (13)
  - expert quote and expert-connect cards (13 / 12)
  - customer-success document cards (10)
  - Let's Talk / Explore Careers duo (10)
  - services grid (10)
  - stack cards (7)
  - video hero (7)
  - campaign contact form (3)

## Do's and Don'ts

Descriptive only, recorded as observed:
- Gradient appears as an accent (text emphasis, glows, strips), never as a full-page background.
- CTAs are uppercase in copy, short and imperative.
- The same Satoshi family is used for display and body; mono is reserved for labels.
