# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Two primary audiences, weighted equally (confirmed 2026-11-30):

- **Shippers' logistics staff.** People at companies that ship dangerous goods, often not DG specialists themselves, who need a shipment classified, packed, labeled, documented and inspected so it is accepted by the carrier without delays or rejections.
- **Freight forwarder operations staff.** People who know the rules and need dependable Dangerous Goods Declarations and pre-shipment inspections, fast, to keep their customers' freight moving.

Carriers handling dangerous goods are a secondary audience.

Invoices are paid by the client company's accounting team, not by the people who request jobs. Each company has an accounts email in its settings, and invoices HazPack sends go there (confirmed by the owner, 2026-11-30). Portal features about paying should not be aimed at job requesters.

Client portal users (existing clients only): a company signs in, then each person picks their name and enters a PIN. Company **admins** see every job in the company; **members** see only their own jobs and files. **HazPack staff** use a separate staff sign-in to run jobs, quotes, invoices and clients.

## Product Purpose

HazPack Compliance Solutions is a dangerous goods shipping support business based in the Los Angeles area. The public website (hazpackcompliance.com) explains the services, teaches the basics through the Resources guides, and turns visits into quote, inspection and contact requests. The client portal (/portal) is where active clients request jobs, upload documents (DGD, SDS, UN 38.3, photos), follow job status, accept quotes, pay invoices and message HazPack.

Success: shipments that move on time and without costly surprises; for the site, qualified quote requests; for the portal, clients who can see where every job stands without phoning.

## Positioning

All four confirmed as true by the owner (2026-11-30):

- **We come to you.** Mobile service at the client's site or dock across LAX, Long Beach, Ontario, Orange County and surrounding areas.
- **Urgent help.** Last-minute shipments and compliance problems fixed fast (DG emergency support). Phone hours are Mon–Fri, 9am–5pm Pacific; there is no after-hours line, so urgency claims must not imply 24/7 cover.
- **One team, all modes.** Air (IATA DGR), ocean (IMDG Code) and US ground (49 CFR) handled by the same specialists.
- **Direct specialist access.** A small team: clients deal with the person doing the work, not a call centre.

## Operating Context

- Work stages for a shipment: classify (from the SDS), choose packaging, pack and close, mark and label, prepare the paperwork (DGD where required), inspect before it ships. Inspection-only jobs: review paperwork, inspect packaging, check marks and labels, check the declaration against the package, report findings, clear to ship.
- Services: DG classification, documentation & DGD, packaging & labeling, DG inspections, DG emergency support, DG consulting, temperature control, dry ice services.
- Industries served: oil & gas, aerospace & defense, pharmaceuticals, chemicals, medical devices, energy & renewables, government.
- Shipment states in the portal: Cleared to ship, Needs correction, In progress, Completed. Invoice states: Paid, Due, Overdue.
- The carrier makes the final decision on acceptance; illustrations of how a package is built or inspected are labelled "Illustration only".
- Clients receive branded notification emails (job opened, correction needed, message, documents added, quote, invoice); wording source is `../EMAIL TEMPLATES/`.

## Capabilities and Constraints

- Public site: static HTML/CSS/JS, no build step, served by Vercel with clean URLs. Header and footer are repeated in every page's HTML. Quote form via Web3Forms; `/contact` is a rewrite to `/quote` in question mode.
- Portal: `portal/app.js` on Node API functions in `api/`, Supabase storage in Production. Uploads limited to 3 MB. Records are purged 5 months after creation. Libraries are served from `portal/vendor/`, never a third-party CDN. Content Security Policy keeps scripts `'self'` only.
- Job reference (owner decision 2026-12-01): the reference the client enters (for example PO-48090) is the job's name everywhere, for clients and for HazPack staff alike. HazPack's internal number (HP-…) is secondary.
- Quote page phone number (owner decision 2026-12-01): shown in "Prefer to talk?", plus one short urgent-call line above the form on phones only.
- Portal theme (owner decision 2026-11-30): clients will choose between light and dark. The portal is dark today and no switch is built yet.
- `main` is live; work happens on `portal-ui` (tracks `client-portal`). Merging to `main` needs the owner's explicit go-ahead each time.
- Terminology: name regulations exactly and in this order: IATA DGR (air), IMDG Code (ocean), 49 CFR (US ground). Use "Dangerous Goods Declaration (DGD)", "UN number", "proper shipping name", "packing group", "hazard class".
- Open: IMDG (ocean) and 49 CFR (ground) statements in the Resources guides not yet verified against current editions (air rules checked against IATA DGR 67th ed., 2026). Possible separate quotes@/info@ mailbox undecided.

## Brand Commitments

- Name: HazPack Compliance Solutions. Logo: navy shield with an orange check and chevrons; use the supplied files only, never redraw or recolor (`../HazPack-Design-System/assets/Logos`).
- Voice: plain-spoken specialist talking to a shipper or forwarder. "You" for the reader, "we" for HazPack. Sentence-case headlines. No exclamation marks, emoji or hype words.
- Flyer line "DG COMPLIANCE DONE RIGHT. FIRST TIME." is reserved for print and hero bands.
- Primary action everywhere: "Request a Quote". Header carries a navy "Client Portal" button and no phone number (owner's choice; do not revert).
- Contact: lax-dgr@hazpackcompliance.com, +1 (310) 425-3712 (Mon–Fri, 9am–5pm Pacific, shown next to every number). Promise: "We reply within one business day."
- The incumbent visual system is recorded in `../HazPack-Design-System/` (tokens, components, README).

## Evidence on Hand

- **Credentials, confirmed as worded (2026-11-30):** "IATA DGR certified", "IMDG trained", "49 CFR compliant". Use exactly this wording; do not upgrade "trained" or "compliant" to "certified".
- **"100% American owned"**, confirmed as worded by the owner (2026-11-30). Used on the home page badge and About text.
- **Client testimonials:** exist and clients agreed to share them, but none are in the repository yet. Ask the owner for the exact text and attribution; never write or paraphrase one.
- **Own job photos:** exist and the owner holds the rights, but none are in the repository yet. Ask for the files; until then use the drawn SVG illustrations. The flyer's Canva photos are not cleared for web use.
- **Absent, must not be fabricated:** named client logos, case studies, shipment volumes or statistics, years in business, pricing, turnaround guarantees, press.
- Resources: eight educational guides in `resources/` (glossary, what is hazmat, DG classes, lithium batteries, DGDs, enforcement and penalties, overpacks, dry ice). No penalty dollar amounts are quoted, on purpose.

## Product Principles

1. **Claim only what is true.** Every credential, promise and number traces to the owner. Accuracy is the product; an overstatement on the site undermines the service itself.
2. **Serve the non-expert and the expert at once.** Explain enough for a shipper who is unsure what they have, without slowing down a forwarder who knows exactly what they need.
3. **Every page leads to a next step.** A quote, an inspection request, a call in business hours, or the portal. No dead ends.
4. **Status is never ambiguous.** In the portal, a client should always know what state a job is in, what is needed from them, and what happens next. Never show state by color alone.
5. **Local and human.** The firm comes to the dock and answers its own phone; the product should feel like that, not like a faceless platform.

## Accessibility & Inclusion

- Text contrast at least 4.5:1 (the design system's accessible navy and orange pairs exist for this). One owner-approved exception (2026-11-30): website orange buttons keep white text (2.8:1). Orange text on white still uses `orange-ink`.
- Visible focus on every interactive element; respect `prefers-reduced-motion` for the step animations and all transitions.
- Status and state always carry a text label, never color alone.
