# Mainstreet Acres — main website

The main site for Mainstreet Acres (22700 Krome Ave, Miami, FL 33170), the Old Western inspired destination in Miami's Redland. Plain HTML, CSS and JS. No build step.
Replaces the old Adobe Muse page at mainstreetacres.com. The weekend farmers market vendor site is a separate project (`Desktop\Mainstreet Acres Market`).

## Pages
- `index.html` — Home: hero, experiences, featured event, parties, N Privado, plan-your-visit CTA
- `about.html` — About Mainstreet Acres (story, what we blend, vision)
- `visit.html` — Plan Your Visit (location, reservations, waiver, animals, market, events, map)
- `parties.html` — Private Parties and the four packages
- `events.html` — Upcoming Events: featured event + calendar with filters (data in `assets/events.js`)
- `market.html` — Weekend Market, links to the vendor site
- `n-privado.html` — N Privado membership: prices, privileges, request-a-call form
- `waiver.html` — Florida agritourism WARNING + full participation agreement + signing form
- `404.html`

## Forms (FormSubmit → stephanie@cmgproducts.net)
- **N Privado:** name, phone, email, Individual ($1,500) or Corporate ($5,000).
- **Waiver:** adult name, child names (add as many as needed), phone, email, date filled in automatically, two required agreement boxes. The email includes the date and Miami time it was signed and which agreement version was accepted.
- Safety: 12 s timeout, no double sends, loading and error states, honeypot, length limits, blank answers rejected.
- The first real submission sends an activation email to the inbox. Click the link once.

## Editing events
Open `assets/events.js`, copy an event block, change the title, dates, category, summary and ticket link. Past events hide by themselves. `featured: true` puts an event in the big featured box.

## Design
Rustic yet sophisticated: warm neutrals, SVG wood grain, Rye (Western sign type), Rokkitt (slab headings), Lato (text), Yellowtail (script accents). N Privado uses its own black, gold and red look.
Motion: GSAP 3.12.5 + ScrollTrigger with Skiper UI / Componentry-style effects (words intro, text-roll nav, expand-on-hover experiences, velocity marquee, scroll-highlighted text, magnetic buttons, WebGL gradients). Respects "reduce motion"; content shows without JavaScript.

## Before launch
- **Photos:** the lifestyle photos in `assets/img/` (western-street, western-town, western-storefront, highland-cow, goats, birthday, string lights, concert, farm-family) are Unsplash placeholders. Swap in real Mainstreet Acres photos with the same file names.
- **Hours and admission** aren't on the site yet (Plan Your Visit says to call). Add them when the client sends them.
- **Waiver:** have the client's attorney confirm the online waiver meets Florida requirements, especially for minors. Emails from FormSubmit are the record, so keep them.
- Logo, flyers, the New Year's flyer and the N Privado video are the client's own files from mainstreetacres.com and the client.

## Hosting
GitHub Pages (Settings → Pages → `main` / root), or upload all files to the current server in place of the old Muse files.
