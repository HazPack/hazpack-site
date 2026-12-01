---
name: HazPack Compliance Solutions
description: Dangerous goods shipping support. Navy shield, orange check, every shipment cleared.
colors:
  navy: "#183152"
  navy-deep: "#0f2139"
  orange: "#F37A21"
  orange-dark: "#d9650f"
  orange-ink: "#b5530a"
  orange-soft: "#fdeede"
  on-orange: "#ffffff"
  on-navy: "#ffffff"
  on-navy-muted: "#c9d4e6"
  hero-lead: "#d6dfeb"
  surface: "#ffffff"
  surface-tint: "#f3f6fa"
  line: "#dde3ec"
  field-line: "#7d8ca3"
  ink: "#1b2535"
  muted: "#5a6678"
  success: "#17794a"
  success-soft: "#e0f3e8"
  warning: "#a15c00"
  warning-soft: "#fff0d1"
  danger: "#b3341d"
  danger-soft: "#fbe3de"
  info: "#24609e"
  info-soft: "#e1edf9"
  dark-surface: "#0c1422"
  dark-surface-tint: "#131e31"
  dark-rail: "#0f1a2c"
  dark-line: "#26354d"
  dark-field-line: "#5f7396"
  dark-ink: "#e6ecf5"
  dark-muted: "#9aa9bf"
  dark-navy-text: "#7f9cc4"
  dark-orange-ink: "#f3883a"
  map-night: "#0c1829"
typography:
  display:
    fontFamily: "Archivo, system-ui, -apple-system, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif"
    fontSize: "clamp(2.2rem, 5.2vw, 3.7rem)"
    fontWeight: 800
    lineHeight: 1.12
    letterSpacing: "-0.015em"
  headline:
    fontFamily: "Archivo, system-ui, sans-serif"
    fontSize: "clamp(1.7rem, 3.4vw, 2.5rem)"
    fontWeight: 800
    lineHeight: 1.12
    letterSpacing: "-0.015em"
  title:
    fontFamily: "Archivo, system-ui, sans-serif"
    fontSize: "1.15rem"
    fontWeight: 700
    lineHeight: 1.12
    letterSpacing: "-0.015em"
  body:
    fontFamily: "Archivo, system-ui, sans-serif"
    fontSize: "17px"
    fontWeight: 400
    lineHeight: 1.6
  body-app:
    fontFamily: "Archivo, system-ui, sans-serif"
    fontSize: "15px"
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: "'Archivo Narrow', Archivo, system-ui, sans-serif"
    fontSize: "0.85rem"
    fontWeight: 700
    lineHeight: 1.6
    letterSpacing: "0.16em"
  mono:
    fontFamily: "ui-monospace, 'SF Mono', Menlo, Consolas, monospace"
    fontSize: "0.88em"
    fontWeight: 500
rounded:
  xs: "4px"
  sm: "8px"
  md: "10px"
  panel: "12px"
  lg: "14px"
  xl: "18px"
  pill: "999px"
spacing:
  "1": "4px"
  "2": "8px"
  "3": "12px"
  "4": "16px"
  "5": "24px"
  "6": "32px"
  "7": "48px"
  "8": "72px"
  "9": "92px"
components:
  button-primary:
    backgroundColor: "{colors.orange}"
    textColor: "{colors.on-orange}"
    typography: "{typography.body}"
    rounded: "{rounded.md}"
    padding: "14px 26px"
  button-primary-hover:
    backgroundColor: "{colors.orange-dark}"
    textColor: "{colors.on-orange}"
  button-navy:
    backgroundColor: "{colors.navy}"
    textColor: "{colors.on-navy}"
    rounded: "{rounded.md}"
    padding: "9px 12px"
  button-ghost-on-navy:
    backgroundColor: "transparent"
    textColor: "{colors.on-navy}"
    rounded: "{rounded.md}"
    padding: "14px 26px"
  button-outline:
    backgroundColor: "transparent"
    textColor: "{colors.navy}"
    rounded: "{rounded.md}"
    padding: "14px 26px"
  card:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.lg}"
    padding: "28px 24px"
  chip-industry:
    backgroundColor: "{colors.navy}"
    textColor: "{colors.on-navy}"
    typography: "{typography.label}"
    padding: "20px 18px"
  input:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
    padding: "12px 14px"
  pill-success:
    backgroundColor: "{colors.success-soft}"
    textColor: "{colors.success}"
    rounded: "{rounded.pill}"
    padding: "2px 10px"
  pill-warning:
    backgroundColor: "{colors.warning-soft}"
    textColor: "{colors.warning}"
    rounded: "{rounded.pill}"
    padding: "2px 10px"
  pill-danger:
    backgroundColor: "{colors.danger-soft}"
    textColor: "{colors.danger}"
    rounded: "{rounded.pill}"
    padding: "2px 10px"
  pill-info:
    backgroundColor: "{colors.info-soft}"
    textColor: "{colors.info}"
    rounded: "{rounded.pill}"
    padding: "2px 10px"
  portal-rail:
    backgroundColor: "{colors.dark-rail}"
    textColor: "{colors.dark-ink}"
    width: "236px"
  portal-panel:
    backgroundColor: "{colors.dark-surface-tint}"
    textColor: "{colors.dark-ink}"
    rounded: "{rounded.lg}"
---

# Design System: HazPack Compliance Solutions

## Overview

**Creative North Star: "The Cleared Package"**

Everything on screen should look the way a shipment looks when HazPack has finished with it: checked, labelled, sealed and ready for the carrier. Nothing loose, nothing decorative for its own sake. Navy is the box and the paperwork, the steady material everything sits in. Orange is the mark that says something has passed, or that something needs action now. When orange appears, it means something.

The public website (Persuade and Read surfaces) is light: white and pale-tint sections punctuated by deep navy bands, with drawn SVG illustrations of packages, labels and routes rather than photography. The client portal (Operate) currently runs dark, with a navy-black rail and panels, a globe route map and status pills; a light portal theme is also part of the system (see Colors), and the owner's direction is that clients will be able to choose between them. Both surfaces share one type family, one radius scale and one vocabulary of shipping-world details: the diagonal hazard stripe, crop-mark corner brackets, UN numbers in a monospaced outline, and the orange dot that marks a completed step.

The tone is a specialist's, not a startup's: confident, plain and exact. Density is generous on the website and compact on the portal, where scanability beats atmosphere.

**Key Characteristics:**
- Navy carries the brand; orange is the signal, used sparingly.
- One family (Archivo) at heavy weights for headings, Archivo Narrow uppercase for labels.
- Flat surfaces with 1px hairlines; shadow only as a response to hover or for raised panels.
- Shipping-world details (hazard stripe, corner brackets, UN outline, orange step dots) instead of stock icons or emoji.
- Drawn illustrations in navy, orange and cardboard tan, always marked "Illustration only".

## Colors

A two-colour brand (deep shipping navy and safety orange) on cool, blue-tinted neutrals, with four semantic colours reserved for status.

### Primary
- **Shipping Navy** (navy): the logo shield, hero and footer bands, navy sections, industry chips, the Client Portal button, headings on light grounds, avatars. The colour of the box and the paperwork.
- **Deep Hold Navy** (navy-deep): the dark end of every hero gradient, the footer ground, the dark half of the hazard stripe. Gradients run `navy-deep → navy (60%) → #22446f`; the last stop is a one-off lift tone, not a token.

### Secondary
- **Safety Orange** (orange): the logo's check and chevrons, primary buttons, step numbers, progress fills, focus outlines, eyebrows on navy, corner brackets, the hazard stripe. Never a background for large areas.
- **Pressed Orange** (orange-dark): hover state of orange fills, nav link hover, required-field asterisks.
- **Orange Ink** (orange-ink): every piece of orange text on a light ground: eyebrows on white and tint sections, the current-page nav link, links, required asterisks, list markers. Bright orange text appears only on navy.
- **Orange Wash** (orange-soft): the portal's selected-row and notice-bar tint.

### Neutral
- **White** (surface) and **Cool Paper** (surface-tint): page grounds. Website sections alternate between them; navy bands interrupt.
- **Hairline** (line): every 1px border on cards, tables, dropdowns and dividers. **Field Edge** (field-line) is the darker border on form fields, checkboxes and search boxes, kept at 3:1 or better so controls stay visible; hover darkens it to Slate Muted. The portal uses **Night Field Edge** (dark-field-line) in dark.
- **Slate Ink** (ink): body text. **Slate Muted** (muted): supporting copy, card descriptions, fine print.
- **On Navy** (on-navy), **Hero Lead** (hero-lead) and **Navy Haze** (on-navy-muted): text on navy. Navy Haze is the one muted tone for secondary text on navy: breadcrumbs, the footer, hero tile labels and pending steps.

### Status
- **Cleared Green** (success / success-soft): Cleared to ship, Paid.
- **Amber Hold** (warning / warning-soft): In progress, Due.
- **Correction Red** (danger / danger-soft): Needs correction, Overdue.
- **Manifest Blue** (info / info-soft): Completed, Request received.

### Dark theme (portal)
The portal runs dark by default: `data-theme="dark"` on `<html>` switches these values on, and without it the light values above apply. A client-facing switch only needs to set that attribute.

- **Night Ground** (dark-surface), **Night Panel** (dark-surface-tint), **Night Rail** (dark-rail), **Night Hairline** (dark-line): the portal's grounds, darkest to lightest.
- **Night Ink** (dark-ink) and **Night Muted** (dark-muted): text.
- **Night Navy** (dark-navy-text): navy-coloured headings and job IDs on dark grounds, where true navy would be 1.4:1.
- **Night Orange** (dark-orange-ink): accent text on dark.
- **Map Night** (map-night): the globe route map's ground. Status colours lighten in dark (`#55c58a`, `#f0b24f`, `#f2806b`, `#7db4ee` on deep tinted grounds); see the sidecar.

### Named Rules
**The Signal Rule.** Orange is a signal, not a surface. It marks the primary action, a completed step, an active state or something that needs attention. If a screen has orange on more than a few small elements besides its one primary button, something is decoration.

**The White-on-Orange Rule.** Orange buttons on the website carry white text (`on-orange`). This is the owner's decision (2026-11-30), made knowing white on orange is 2.8:1, below the 4.5:1 text standard. Keep button labels bold and at least 15px. The portal currently sets dark ink on its orange buttons; that difference is open, so ask before changing either surface to match the other.

**The Never-Colour-Alone Rule.** A status is always a word in a pill, never a coloured dot or tint by itself.

## Typography

**Display Font:** Archivo (with system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial)
**Label Font:** Archivo Narrow (with Archivo)
**Mono Font:** ui-monospace (SF Mono, Menlo, Consolas)

**Character:** A sturdy grotesque set heavy and tight for headings, like the bold sans on a shipping mark, with a condensed uppercase cut for the small labels that read like stencilled box text.

### Hierarchy
- **Display** (800, clamp 2.2–3.7rem, 1.12): one per page, in hero bands. On navy it is white with the closing phrase in orange ("the right way.").
- **Headline** (800, clamp 1.7–2.5rem, 1.12): section headings in navy.
- **Title** (700, 1.15rem, 1.12): card and step titles. Portal page titles use 800 at 22px.
- **Body** (400, 17px, 1.6): website copy, max about 34em for hero leads and 760px for resource prose. **Body-app** (15px, 1.5) for the portal; tables run 13.5px.
- **Label** (Archivo Narrow 700, 0.85rem, 0.16em tracking, uppercase): eyebrows above headings, stat-tile keys, fact-tile labels, chip text (0.07em tracking there).
- **Mono** (0.88em): UN numbers and job IDs, inside a navy outline on light grounds.

### Named Rules
**The Two Weights Rule.** Headings are 800, emphasis is 700, body is 400. Nothing in between except 600 for nav and form labels.

**The Exact Names Rule.** Regulation names are set in full, never further abbreviated: IATA DGR, IMDG Code, 49 CFR.

## Layout

Content sits in a centred column `min(1160px, 100% - 40px)`. Website sections pad 92px top and bottom (`spacing.9`), resource pages 64/84px. Section heads cap at 720px with 46px below. Card grids are four up, dropping to two at 1100px and one on phones; split layouts (hero, about, quote, builder) are asymmetric two-column grids (1.25fr/.75fr, 1.2fr/.8fr) that stack at 900–960px. The header is sticky at 76px with a translucent white ground and blur; below 900px the menu collapses into a hamburger.

The portal is a 236px sticky left rail plus one working column padded 20/24px. Dashboard stats auto-fit at a 180px minimum; tables run full width inside a panel.

Breakpoints in use: 1100px, 960px, 900px, 760px, 600px.

## Elevation & Depth

Flat by default. Depth comes from tonal bands (white, tint, navy) and 1px hairlines, not from shadow. Shadows appear only as a response to hover, or under a few panels that genuinely sit above the page.

### Shadow Vocabulary
- **Card lift** (`box-shadow: 0 14px 34px rgba(24,49,82,.12)`): cards on hover, paired with a 3px upward move.
- **Raised panel** (`box-shadow: 0 18px 44px rgba(24,49,82,.10)`): the quote form and similar standalone panels.
- **Dropdown** (`box-shadow: 0 18px 40px rgba(24,49,82,.16)`): menus and multi-select panels.
- **Focus ring** (`box-shadow: 0 0 0 3px rgba(243,122,33,.2)`): fields on focus, with an orange border.

### Named Rules
**The Earned Lift Rule.** Surfaces are flat at rest. A shadow means "this responds to you" or "this floats above the page". Never use one as decoration.

## Shapes

Gently rounded, never pill-soft except where a pill means status. Buttons and fields are 10px (`rounded.md`), small buttons and dropdown items 8px, dropdown panels, service icon tiles and the builder's step buttons 12px (`rounded.panel`), cards and tables 14px (`rounded.lg`), large panels such as the quote form and sign-in card 18px (`rounded.xl`). Stat tiles and fact tiles drop to 4px or square so their corner brackets read cleanly.

Recurring forms:
- **Left-edge tab:** navy chips and value callouts have a 5px orange left border and square left corners, rounded only on the right, like a tabbed shipping label.
- **Crop-mark corner brackets:** thin orange L-brackets at each corner of fact tiles and stat tiles (12px arms, 2px stroke), drawn with background layers. They extend to 18–20px on hover. A Needs-attention tile uses red brackets.
- **Hazard stripe:** a 10px band of 45° orange and deep-navy stripes (16px each) under the header on hero pages.
- **Circles:** step numbers (46px orange, deep-navy numeral), orange dots with a soft halo for completed steps, hollow dots for pending ones.

## Components

### Buttons
Solid, bold and plainly labelled.
- **Shape:** gently rounded (10px), 2px transparent border so outline variants share a box.
- **Primary:** orange fill, white text, Archivo 700, 14px 26px padding (`btn-sm` 10px 18px). The label is almost always "Request a Quote".
- **Hover / Focus:** orange-dark fill and a 1px lift over .15s; focus is a 3px solid orange outline at 2px offset.
- **Navy:** the header's Client Portal button, navy fill with white text, same size as the small primary. It stays a button, never a text link.
- **Ghost on navy:** transparent with a 45% white border, white text; border goes solid white on hover.
- **Outline:** navy text and 2px navy border on light grounds ("See all services").
- **Portal:** compact (10px 16px, 13px small), dark ghost buttons use a hairline border and become pill-shaped in toolbars.

### Chips
- **Industry chip:** navy block, white Archivo Narrow uppercase, 5px orange left edge, right corners rounded 10px.
- **Credential badge:** navy pill, white 700 text, preceded by an orange check.

### Cards / Containers
- **Corner Style:** 14px.
- **Background:** white on tint sections; night panel in the portal.
- **Shadow Strategy:** flat; card lift on hover (see Elevation).
- **Border:** 1px hairline, darkening to field-line on hover.
- **Internal Padding:** 28px 24px. Service cards open with a 52px navy square icon tile holding an orange line icon (1.8 stroke).

### Inputs / Fields
- **Style:** white ground, 1.5px Field Edge border, 10px radius, 12px 14px padding, 1rem text; labels are navy 600 at .9rem above the field.
- **Hover:** border darkens to Slate Muted.
- **Focus:** orange border plus the 3px orange focus ring.
- **Error:** border turns `#c0392b`; messages sit below in red 600. Required marks are orange-dark asterisks.
- **Choice rows:** radio and checkbox options are full-width bordered rows with an orange `accent-color`; custom multi-selects use the same field shell with a navy chevron.

### Navigation
- **Website header:** logo left at 50px tall, links in navy 600 at .97rem with 26px gaps, hover to orange-dark. A Resources dropdown opens on hover (desktop) or tap, as a white 12px-radius panel. Request a Quote (orange) and Client Portal (navy) end the row. No phone number in the header.
- **Mobile:** hamburger of three navy 2.5px bars below 900px.
- **Footer:** deep navy ground with a 6px orange top border, three columns (brand, links, contact) stacking at 760px; the logo sits on a white rounded tile.
- **Portal rail:** logo on a white tile, organisation block, then icon-and-label links (14px, muted, with counts). The active link turns ink and 650 weight on a rail-hover tile (`#1a2840` in dark) with a 3px orange inset left edge; a second tile glides under the pointer on hover. The rail can collapse to 64px. Recent jobs list below with status dots and mono IDs.

### Status Pills
Soft-tinted pill (999px), 12–12.5px 600 text in the matching status colour. Shipment states: Cleared to ship, Needs correction, In progress, Completed, plus Request received. Invoice states: Paid, Due, Overdue.

### UN Number Outline
Mono 500 at 12px inside a 1.5px navy-outline box with 4px corners: the one place the interface looks like a package marking.

### Step Illustrations (signature)
The Home package builder and the Services inspection walkthrough: a numbered list of six steps beside a sticky white stage with a drawn SVG package. Each step reveals pieces of the drawing (fade and spring, strokes drawing in over .55s) and advances an orange progress bar. Always captioned "Illustration only" with the carrier-acceptance note.

### Globe Route Map (signature, portal)
A dotted globe on map-night with orange arcs and aircraft glyphs from LAX to each job's destination, and floating dark chips for labels.

## Do's and Don'ts

### Do:
- **Do** keep pages mostly white and cool paper, with navy bands for emphasis and orange for the signal.
- **Do** set orange text in Orange Ink on light grounds and keep form-control borders at 3:1 or better.
- **Do** use Archivo 800 with -0.015em tracking for headings and Archivo Narrow uppercase for small labels.
- **Do** show every status as a labelled pill, never colour alone.
- **Do** set UN numbers and job IDs in mono inside the navy outline.
- **Do** use the supplied logo files only: full colour on light, reversed on navy, on a white tile where a dark ground needs the full-colour mark.
- **Do** label package and inspection drawings "Illustration only" and say the carrier makes the final decision.
- **Do** respect `prefers-reduced-motion`: transitions and step animations switch off.
- **Do** keep motion short (.15–.25s for state, up to .7s for illustration reveals) and the hover lift small (1–3px).

### Don't:
- **Don't** use stock icon sets or emoji; use the logo mark, the orange hazard diamond, simple navy line icons and the orange dot.
- **Don't** fill large areas with orange or put orange body text on white (use orange-ink).
- **Don't** add shadows to surfaces at rest.
- **Don't** redraw, recolour or retype the logo.
- **Don't** abbreviate regulation names beyond IATA DGR, IMDG Code and 49 CFR.
- **Don't** add a phone number to the header or turn the Client Portal button back into a text link.
- **Don't** use the flyer's Canva photography on the web.
