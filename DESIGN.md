# DESIGN — Bibi's Pizza Deva

## Physical scene
A phone held at 21:00 in a dim living room, screen brightness low, thumb scrolling.
The page should feel like the glow of an oven mouth in a dark kitchen: black-brown dark,
light coming from one warm source, cheese and tomato catching it.

## Brand voice words (physical)
Loud, generous, oven-hot. Physical object: a hand-painted pizzeria shop sign at night,
enamel letters lit from below.

## Colour strategy: Committed
Dark oven-brown surface carries the page; **tomato red drenches** two whole bands
(order + marquee) so the page is not timid. Cream is the text colour, never pure white.

| role | value |
|---|---|
| --ink (surface) | oklch(0.16 0.012 40) |
| --ink-2 | oklch(0.21 0.016 40) |
| --cream (text) | oklch(0.95 0.03 85) |
| --tomato (committed, = logo red #f11419) | oklch(0.60 0.235 28) |
| --ember (orange) | oklch(0.72 0.17 55) |
| --gold | oklch(0.82 0.13 82) |
| --basil (tiny accent only) | oklch(0.58 0.12 145) |

No #000, no #fff. All neutrals tinted toward hue 40.

## Type
- Display: **Bricolage Grotesque**, wdth 75, wght 800, tight tracking (-0.03em), line-height .88. Has mass; reads like sign lettering.
- Accent: **Gloock** (heavy high-contrast serif) for one or two words per headline only, in gold or ember.
- Body: Bricolage Grotesque 400, opsz 14.
- Both verified for ă â î ș ț.

## Motion
- Hero: real three.js geometry (React Three Fiber), progress driven by GSAP ScrollTrigger over a tall story track.
- Lenis smooth scroll (no CSS sticky depends on it; pins are GSAP).
- Reveals: GSAP, short (0.8–1.1s), expo/power3 out.
- prefers-reduced-motion: no Lenis, no scrub, static pizza, all content visible.
- Mobile: dpr ≤ 1.5, fewer particles, no cursor-follow image.

## Forbidden in this project
- Playfair, Cormorant, Fraunces, Inter, DM Sans, any font on the reflex list.
- Red-white checkered patterns, chalkboard textures, Italian flag stripes.
- Gradient text, side-stripe borders, glass on everything (glass only on nav pill + mobile order bar).
- Identical icon-title-text card grids. Hero-metric stat blocks.
- Em dashes in copy. Invented products/prices/hours/address.
- Stock pizza photos.

## Logo
Official artwork: `public/logo_bibi-pizza.jpeg`. Crops in `public/brand/` (wordmark, banner), tab icon = chef face (`src/app/icon.png`, `favicon.ico`, `apple-icon.png`), share image `src/app/opengraph-image.jpg`. Slogan: "pizza cu suflet pentru toți".
