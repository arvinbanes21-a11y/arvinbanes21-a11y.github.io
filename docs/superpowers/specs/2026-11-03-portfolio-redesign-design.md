# Portfolio Redesign — Design Spec

Date: 2026-11-03
Status: draft, awaiting review

## Why

One rebuild that serves four goals at once:

1. **Job / internship hunting.** A recruiter gets who you are and what you've built in 30 seconds.
2. **Freelance clients.** A small business sees what you can build for them and how to reach you.
3. **Fresh look.** Minimalist, editorial, two colors, and it feels alive.
4. **Leaner codebase.** About 25 components down to roughly 8, no Firebase, content in one file.

## Decisions

| Topic | Decision |
|---|---|
| Stack | Stay on Next.js 14 + React + Tailwind, static export to GitHub Pages (existing workflow). |
| Content source | One typed file, `src/content/site.ts`. Firebase removed entirely (profile override, seed, contact backup). |
| Contact delivery | Keep Web3Forms (already working). |
| Positioning | Umbrella niche for now: *"I design and ship AI-powered web & mobile apps."* One line in `site.ts`, easy to sharpen later. |
| Kept | 3D lanyard ID card (restyled). |
| Cut | Dark-mode alter ego, mock certs, golden easter egg, photo gallery, particle/LiquidEther backgrounds, typewriter, tilt cards, accordion hover grid, résumé modal, `/about` route, sound FX. |
| Theme toggle | **None.** The page alternates cream and navy sections, so it already shows both halves of the palette. *(Veto this if you want a full dark mode.)* |

## Visual system

### Color

| Token | Hex | Use |
|---|---|---|
| `cream` | `#F8F0E5` | light section background; text on navy |
| `navy` | `#082052` | text on cream; navy section background; lanyard card and strap |
| `cream/60`, `navy/60` | same colors at 60% | secondary text, hairline borders |

No third accent color. Emphasis comes from contrast, an underline, or swapping the two colors.

### Type

- **Display:** Instrument Serif (name, section headings, case-study titles). Large and quiet.
- **Text / UI:** Montserrat (body, labels, nav, buttons).
- Both loaded with `next/font/google`.
- Scale: name ~clamp(56px, 10vw, 144px); section heading ~clamp(36px, 5vw, 64px); body 17–18px; labels 13px uppercase with tracking.

### Motif

- **Four-point star**, the signature element. It appears next to the name in the hero and on the contact closer, and doubles as the favicon. Nowhere else.
- **Diagonal edges** between cream and navy sections, echoing the palette board.
- **Faint grain** over backgrounds, like the linen swatch.

### Layout

Generous whitespace. Content max-width ~1200px, 16px side gutter on phones. No cards-in-cards; work items are rows, not tiles.

## Page structure

### Home (single scroll)

1. **Hero (cream)**
   - Name in serif + star.
   - Headline (umbrella niche).
   - A "currently" line: *Building: AR food-portion thesis · Iloilo, 9:41 PM* (live local time, Asia/Manila).
   - Lanyard on the right; below the text on phones.
   - Scroll triggers **the dive** (see Motion).
2. **Selected work (navy)**
   - Editorial rows: number, title, one-line outcome, stack, year.
   - Hover reveals the cover image.
   - Each row links to `/work/[slug]`.
3. **About (cream)**
   - Short bio.
   - Three plain "what I can build for you" lines for clients.
   - The four existing skill categories (real-work-backed). No percentage bars.
4. **Path (cream)**
   - The six timeline entries as a compact dated list.
   - Real certs only (Cisco ×3, TESDA NC II), each linking to its PDF.
5. **Contact (navy)**
   - Big closing line + star.
   - Email, Web3Forms form (name, email, brief), social links, résumé PDF link.

Navigation is a minimal top bar: name/star on the left; Work, About, Contact anchors and Résumé on the right. It switches cream/navy to match the section underneath.

### Case study (`/work/[slug]`, one shared template)

Title, role, year, stack. Then three sections: **Problem → What I built → Result**. Then images and live / GitHub links, plus next-project navigation at the bottom.

## Motion: "alive and breathing"

### The breath

One shared rhythm, `--breath: 7s` (ease-in-out, alternating). Every idle motion uses it, so the site moves as one organism. The value lives in one CSS variable, and the JS side (lanyard) reads the same constant from `site.ts`.

### Everywhere

- **Cursor awareness:** links and buttons lean a few px toward the cursor; the lanyard card turns slightly toward it.
- **Living background:** a barely visible navy shade breathes over the cream (0–2.5% opacity); grain drifts slowly.

### Per section

- **Hero:** lanyard sways idly as if in a soft breeze (small periodic wind force on the physics body) and stays draggable. The name scales ~1% with the breath.
- **The dive** (hero → work): the hero pins for about one viewport of scroll (scrubbed, never snapped). A diagonal navy edge sweeps across the cream from bottom-left to top-right; the card turns as the line passes. The pin releases into the navy work section. Built with GSAP ScrollTrigger (already installed).
- **Section edges:** diagonals tilt ±1–2° with the breath.
- **Work:** rows slide up as they enter. The hovered row's image drifts slowly (pan + ~3% zoom).
- **About:** lines rise in sequence as they enter.
- **Path:** the timeline line draws with scroll; the "now" entry pulses with the breath.
- **Contact:** headline and star breathe; send button has a slow soft glow.

### Guardrails

- Small amplitude, slow tempo. Nothing bounces.
- Animate `transform` and `opacity` only.
- The lanyard pauses rendering when offscreen or the tab is hidden; the existing adaptive tier/static fallback stays.
- `prefers-reduced-motion`:
  - all idle motion stops;
  - the dive becomes a plain section change;
  - the lanyard shows its existing static card (the adaptive tier already does this).

## Lanyard changes

- Strap texture is rewoven in navy with cream text, replacing the current blue ribbon and "// PROFESSIONAL • ARVIN.DEV" print.
- Card front has the portrait and name in the new type; the back says what you're currently building.
- Idle sway plus cursor-look added, as described above.
- Keep the physics, GLB, adaptive quality tiers, and error-boundary fallback as they are. They already work, including on phones.

## Code shape

Target files (indicative):

| Area | Files |
|---|---|
| Content | `src/content/site.ts` (profile, projects, timeline, certs, skills) |
| Pages | `src/app/layout.tsx`, `src/app/page.tsx`, `src/app/work/[slug]/page.tsx` |
| Components | `Nav`, `Hero` (owns the dive), `Lanyard` + `AdaptiveLanyard`, `WorkList`, `About`, `Path`, `Contact` (trimmed `ContactForm`) |
| Styles | `globals.css` (tokens, breath keyframes, grain); Tailwind config maps the tokens |

Removed:

- `ThemeContext`, Firebase files, `seed.ts`, and the cut components.
- `/about`.
- The `firebase` dependency and any other dependency left unused.

## Content needed from you

These block a credible launch, not the build. The build can start with what exists.

1. **Real project images.** Every project cover is currently an Unsplash stock photo. Screenshots of the real apps are needed.
2. **Real links.** Projects 1, 3 and 5 point at a bare `https://github.com` placeholder.
3. **Aura Digital Wealth Platform.** Is this a real project you built? It has no real link and isn't in your timeline. Include it only if it's real.
4. **Case-study copy.** Problem / What I built / Result for each project. I'll draft from the existing descriptions; you correct.
5. **"Currently" line** wording.

## Done means

- `npm run build` produces the static export with no errors; `npm run lint` passes.
- No console errors on home or any case study.
- Checked at 375px and 1440px widths, and with reduced motion emulated.
- Contact form submits through Web3Forms and is fully keyboard-usable.
- GitHub Pages deploy works through the existing workflow.

## Out of scope

- Blog, CMS, analytics, i18n.
- Full dark mode (see Decisions).
- Rewriting the lanyard physics.
