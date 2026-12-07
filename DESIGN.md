# DESIGN.md — Mainstreet Acres

The design system for mainstreetacres.com. Follow it for every new page or section. Format follows the awesome-design-md / Stitch DESIGN.md structure; rules follow Impeccable's anti-slop catalog.

## 1. Visual Theme & Atmosphere
An Old Western town in Miami's Redland, told with restraint: rustic yet sophisticated. Warm daylight, sawn wood, dusty streets, brass hardware. Big real photography does the talking; ornament is sparse (one ★ rule at most per section). The N Privado member club is a separate mood inside the site: candlelit black, gold and red.

## 2. Color Palette & Roles
| Token | Hex | Role |
|---|---|---|
| `--espresso` | #22170f | Darkest surface, top bar, footer base |
| `--saddle` | #4a3423 | Wood surfaces, primary buttons, icon badges |
| `--leather` | #8a5a35 | Secondary accents, focus borders |
| `--rust` | #9e4527 | Links on light, badges, prices; hover for primary |
| `--brass` / `--brass-soft` | #c49a5c / #e2c793 | Accents on dark, current nav item, ★ |
| `--tan` | #d8c0a0 | Light buttons on dark/photo |
| `--cream` / `--parchment` / `--linen` | #f6efe4 / #ede1cd / #fbf7f0 | Page and section backgrounds |
| `--ink` / `--ink-soft` | #241a12 / #5c4d3f | Text |
| N Privado | #0d0907, gold #d4a94e / #f0d58c, red #c4161c | Member-club pages only |
Text on dark surfaces is tinted cream (never gray). Keep contrast ≥ 4.5:1 for body text.

## 3. Typography Rules
- **Rye**: Western sign lettering. Only for one accent line per hero, prices, dates and the WARNING sign. Never for paragraphs.
- **Rokkitt** (600–800): headings. `text-wrap: balance`.
- **Lato** (400/700): body and UI. 17px base, 1.7 line height, max 68ch per line, `text-wrap: pretty`.
- **Yellowtail**: script, only inside the "A lot of memories" style tag lines. Max once per page.
- **Playfair Display**: N Privado headings only.
- No italic display headlines, no all-caps paragraphs (except the legal waiver text), no extreme letter-spacing on body.

## 4. Component Stylings
- **Buttons**: 6px radius, uppercase 14.5px, .12em tracking; fill slides up on hover; arrow nudges right.
- **Icon badges**: white solid icons from `assets/icons.svg` on a 48px saddle tile, placed **beside** the heading (never stacked above it).
- **Packages**: parchment cards with an inner hairline frame; the top tier in wood. Prices in Rye with tabular numbers.
- **Lists of info** (Plan Your Visit, party features): ledger rows with dividers, not boxes.
- **About pillars**: bento grid with unequal sizes; first tile in wood.
- **Forms**: 8px inputs, uppercase labels, inline errors, honeypot, timeout, one send only.
- **Featured event**: flyer shown whole over a blurred copy of itself.

## 5. Layout Principles
Sections: `clamp(80px, 10vw, 140px)` vertical padding, 1280px max width, `max(5vw, 20px)` side gutters. Alternate surfaces (cream → wood → linen → parchment) for rhythm. Avoid rows of identical cards; vary size or use lists. No section labels above headings, no numbered section labels.

## 6. Depth & Elevation
Photos and the featured event may cast a soft shadow. Cards use either a hairline border or a shadow, never both. No glassmorphism, no radial halos, no hard offset shadows.

## 7. Do's and Don'ts
Do: real photos of the property; one clear action per section; plain, warm copy in the client's words.
Don't: emoji as icons, gradient text, auto-scrolling marquees (the banner only moves with scroll), bounce/elastic easing, pulsing dots, placeholder images at launch, generic claims ("world-class").
Motion: GSAP with `power3.out` / `expo.out`; reveals once; respect "reduce motion"; hero dust shader pauses off screen.

## 8. Responsive Behavior
Breakpoints 1180 (menu button), 900 (single column, panels stack), 600 (small phones). No horizontal scroll at 375px. Touch targets ≥ 44px.

## 9. Agent Prompt Guide
"Build in the Mainstreet Acres system: warm wood and cream, Rokkitt headings with one Rye accent line, Lato body at 68ch, white icons beside headings on saddle tiles, ledger lists or a bento grid instead of identical cards, no section kickers, no emoji, no elastic easing, GSAP reveals that respect reduced motion."
