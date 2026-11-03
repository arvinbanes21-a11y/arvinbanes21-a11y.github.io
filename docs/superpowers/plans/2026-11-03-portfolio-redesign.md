# Portfolio Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Rebuild the portfolio as a minimalist cream/navy editorial site with a scroll "dive" hero around the existing 3D lanyard and a site-wide 7s breathing motion system.

**Architecture:**
- Next.js 14 App Router, static export to GitHub Pages (unchanged workflow).
- All content lives in one typed module, `src/content/site.ts`; Firebase and the theme context are removed.
- The home page is five section components. `/work/[slug]` is one server-rendered template.
- Motion: CSS keyframes driven by one `--breath` variable, plus GSAP ScrollTrigger for the dive and the timeline line.

**Tech Stack:** Next.js 14, React 18, TypeScript, Tailwind 3, GSAP 3 (ScrollTrigger), @react-three/fiber + rapier (existing lanyard), Node's built-in test runner for the one logic test file.

**Spec:** `docs/superpowers/specs/2026-11-03-portfolio-redesign-design.md`

## Global Constraints

- **Colors:** only `cream #F8F0E5` and `navy #082052`, plus those two at 60% opacity. No third color.
- **Fonts:** Instrument Serif for display, Montserrat for text/UI, loaded via `next/font/google`.
- **Breath:**
  - `--breath: 7s`, ease-in-out, alternate.
  - JS constant `BREATH_SECONDS = 7` exported from `src/content/site.ts`.
  - Every idle motion uses one of these two.
- **Idle animations:** animate `transform` and `opacity` only.
- **`prefers-reduced-motion: reduce`:**
  - no idle motion, no pin, no scrub;
  - the dive becomes a plain section change;
  - the lanyard uses its existing static tier.
- **No new dependencies.** Remove `firebase`, plus `clsx`/`tailwind-merge` if unused after cleanup.
- **Static export only:** no API routes, no server actions, no `next/image` optimization (use `<img>`).
- **CI and contact form:**
  - CI builds on Node 20.
  - The contact form reads `process.env.NEXT_PUBLIC_WEB3FORMS_KEY`.
- **Gutters and width:** 16px side gutter at phone width; no horizontal page scroll at 320px.
- **Branch:** work on `redesign` (created in Task 1), never directly on `main`.

## Review Focus

1. **Touch devices (no hover):**
   - work cover images must still be visible;
   - magnetic links must be off;
   - dragging the lanyard must not trap page scroll.
2. **Reduced motion:** the page must be fully readable with nothing pinned or hidden, and no element may stay at `opacity: 0`.
3. **Narrow phones (320px):** the rotated diagonal panels and long project titles must not cause horizontal scroll.
4. **Contact failure paths:**
   - missing Web3Forms key, network error, or double submit must show a clear error;
   - the button is disabled while sending;
   - typed text is not lost on error.
5. **Deep links on GitHub Pages:**
   - `/work/<slug>/` loads directly;
   - an unknown slug gets the static 404, not a crash.

---

### Task 1: Content module + logic test

**Files:**
- Create: `src/content/site.ts`, `src/content/site.test.ts`
- Modify: `package.json` (add `test` script), `tsconfig.json` (exclude `**/*.test.ts`)

**Interfaces:**
- Produces, from `src/content/site.ts`:
  - `BREATH_SECONDS: 7`
  - `TIMEZONE: 'Asia/Manila'`
  - `profile: Profile`. Fields:
    - `name`, `headline`, `currently`, `bio: string[]`
    - `services: string[]` (3)
    - `portraitUrl`, `resumeUrl`
    - `social: { github?: string; twitter?: string; linkedin?: string; email: string }`
  - `projects: Project[]`. Fields:
    - `slug`, `title`, `outcome`, `role`, `year`
    - `stack: string[]`, `coverImage`, `images: string[]`
    - `problem`, `built`, `result`
    - `liveUrl?`, `githubUrl?`
  - `timeline: TimelineItem[]` with `{ period, role, org, description, now?: boolean }`
  - `certs: Cert[]` with `{ title, issuer, date, url }`
  - `skillCategories: { category: string; skills: string[] }[]`
  - `getProject(slug: string): Project | undefined`
  - `getNextProject(slug: string): Project` (wraps from last to first)
  - `formatLocalTime(date: Date): string` (`h:mm AM/PM` in `TIMEZONE`)
- All types are declared in `site.ts`. No path aliases inside it, so Node can run it directly.

- [ ] **Step 1: Create the branch.** Run `git switch -c redesign`. Expected: `Switched to a new branch 'redesign'`.

- [ ] **Step 2: Write the failing test** in `src/content/site.test.ts`, using `node:test` and `node:assert/strict`, importing from `./site.ts`:

```ts
test('slugs are unique', () => assert.equal(new Set(projects.map(p => p.slug)).size, projects.length));
test('getProject finds by slug', () => assert.equal(getProject('ai-quiz-engine')?.title, 'AI Note-Taking & Quiz Synthesis Engine'));
test('getProject misses cleanly', () => assert.equal(getProject('nope'), undefined));
test('getNextProject wraps', () => assert.equal(getNextProject(projects.at(-1)!.slug).slug, projects[0].slug));
test('every project has case-study copy', () => assert.ok(projects.every(p => p.problem && p.built && p.result)));
test('no placeholder links', () => assert.ok(projects.every(p => p.liveUrl !== 'https://github.com' && p.githubUrl !== 'https://github.com')));
test('local time is Manila', () => assert.equal(formatLocalTime(new Date('2026-11-03T13:41:00Z')), '9:41 PM'));
test('exactly one timeline entry is now', () => assert.equal(timeline.filter(t => t.now).length, 1));
```

- [ ] **Step 3: Add the script and run the test to verify it fails.**
  - Add `"test": "node --test src/content/site.test.ts"` to `package.json`.
  - Add `"exclude": ["node_modules", "**/*.test.ts"]` to `tsconfig.json` so `next build` doesn't type-check the `.ts` import extension.
  - Run `npm test`. Expected: FAIL, cannot find module `./site.ts`.

- [ ] **Step 4: Implement `src/content/site.ts`.**
  - Port the real content from `src/lib/types.ts` (`INITIAL_LIGHT_PROFILE`, `INITIAL_PROJECTS`, the three Cisco certs in `INITIAL_CERTIFICATES`, `skillCategories`).
  - Add the TESDA NC II cert (`date: 'June 2023'`). Its `url` is omitted unless a PDF exists in `public/certs/`.
  - Copy values:
    - `headline`: `"I design and ship AI-powered web & mobile apps."`
    - `currently`: `"Building: AR food-portion thesis"`
    - `services`: `"Web apps for your business or idea"`, `"Mobile apps (Flutter)"`, `"AI features: smart search, quizzes, assistants"`
  - Projects:
    - Draft `problem`/`built`/`result` (1–3 sentences each) from the existing `description` and timeline text. Claim only what those texts state.
    - Set `outcome` to a one-line version of `result`.
    - Remove the `https://github.com` placeholder links (leave the fields undefined).
    - Keep current `coverImage` values.
  - Timeline: `now: true` only on the thesis entry.
  - `formatLocalTime`: use `Intl.DateTimeFormat('en-US', { timeZone: TIMEZONE, hour: 'numeric', minute: '2-digit' })`.

- [ ] **Step 5: Run the tests.** Run `npm test`. Expected: 8 passing.

- [ ] **Step 6: Commit.**

```bash
git add src/content package.json tsconfig.json
git commit -m "feat: add typed content module for redesign"
```

---

### Task 2: Foundation — tokens, fonts, layout, cleanup

**Files:**
- Modify: `tailwind.config.js`, `src/app/globals.css` (full rewrite), `src/app/layout.tsx`, `src/app/page.tsx` (temporary stub), `package.json`
- Create: `src/app/icon.svg` (four-point star, navy on transparent)
- Delete:
  - `src/app/about/`, `src/context/ThemeContext.tsx`
  - `src/lib/firebase.ts`, `src/lib/seed.ts`, `src/lib/soundFX.ts`, `src/lib/types.ts`
  - `src/app/work/[slug]/ProjectDetail.tsx`
  - components: `AccordionGallery.*`, `CertificatesGallery.*`, `EditableImage`, `EditableText`, `GoldenParticleEasterEgg`, `LiquidEther.*`, `ParticleCanvas`, `PerformanceBackground`, `ProjectCard`, `StudentJourneyModal`, `TechStackPillCloud`, `TiltCard`, `TypewriterText`, `WorksCarousel`, `Navbar`, `Footer`
  - `public/gallery/`, `public/certs/mock-*`, `Mock certs/`, `public/background-grid.png`, `public/background-texture.png`, `public/dark-profile*`, `public/profile-dark*`
- Keep: `AdaptiveLanyard`, `Lanyard`, `ContactForm`, `ScrollReveal`, `usePerformanceProfile`, `media.ts`, `public/lanyard/`

**Interfaces:**
- Produces:
  - Tailwind colors: `cream`, `navy`.
  - Tailwind font families: `font-serif` (`var(--font-serif)`) and `font-sans` (`var(--font-sans)`).
  - CSS utility classes in `globals.css`: `.breathe-scale` (scale 1↔1.01), `.breathe-pulse` (opacity 0.55↔1), `.breathe-drift` (translate 0↔-1.5% + scale 1.03↔1.06), `.breathe-tilt` (rotate −2°↔−0.5°), `.grain` (fixed full-page noise overlay, inline SVG `feTurbulence` data URI, opacity 0.06, drifting by translate ±2% on the breath), `.breath-shade` (fixed full-page navy overlay, opacity 0↔0.025 on the breath; this is the "living background", kept to opacity per Global Constraints).
  - Section tone attribute `data-tone="cream" | "navy"` on every section.

- [ ] **Step 1: Delete** the files listed above. Then run `grep -rE "clsx|tailwind-merge|firebase" src`. Expected: no output.
- [ ] **Step 2: Uninstall the dead dependencies.** Run `npm uninstall firebase clsx tailwind-merge`. Expected: `package.json` lists none of them.
- [ ] **Step 3: Rewrite the Tailwind config and global CSS.**
  - Replace `tailwind.config.js` `theme.extend` with the colors and fonts above. Drop `darkMode`.
  - Rewrite `globals.css`:
    - `:root { --cream:#F8F0E5; --navy:#082052; --breath:7s }`, with `body` on a cream background and navy text;
    - the five classes above, each using `animation: <name> var(--breath) ease-in-out infinite alternate`;
    - `section { overflow-x: clip }`;
    - an `@media (prefers-reduced-motion: reduce)` block setting `animation: none` on all `.breathe-*`, `.breath-shade` and `.grain`.
- [ ] **Step 4: Rewrite `layout.tsx` and stub the home page.**
  - Load `Instrument_Serif` (weight 400, variable `--font-serif`) and `Montserrat` (variable `--font-sans`).
  - Set metadata title `"Arvin F. Bañes — AI-powered web & mobile apps"` and description `profile.headline`.
  - The body renders `<div className="breath-shade" aria-hidden />`, `<div className="grain" aria-hidden />`, then `children`.
  - Stub `page.tsx` as `<main><h1 className="font-serif">{profile.name}</h1></main>`.
- [ ] **Step 5: Verify.** Run `npm run build && npm run lint && npm test`. Expected: build writes `out/`, lint is clean, 8 tests pass.
- [ ] **Step 6: Commit** with `git add -A && git commit -m "chore: strip old site, add cream/navy foundation"`.

---

### Task 3: Shared motion pieces

**Files:**
- Create: `src/hooks/useMagnet.ts`, `src/components/DiagonalEdge.tsx`, `src/lib/navTone.ts`
- Modify: `src/components/ScrollReveal.tsx` (blur off by default; content visible when JS hasn't run, see Step 2)

**Interfaces:**
- `useMagnet<T extends HTMLElement>(strength = 4): React.RefObject<T>`
  - Translates the element up to `strength` px toward the cursor while hovered, and resets on leave.
  - It's a no-op when `usePerformanceProfile()` reports `hasCoarsePointer` or `prefersReducedMotion`.
- `<DiagonalEdge to="cream" | "navy" />` is placed as the last child of a section.
  - It renders an absolutely positioned div, 140% wide, in the `to` color, rotated and animated with `.breathe-tilt`.
  - The parent section needs `relative` and `overflow-x: clip`.
- `setNavTone(tone: 'cream' | 'navy'): void` sets `document.documentElement.dataset.navTone`.
- `ScrollReveal` keeps its existing props.

- [ ] **Step 1: Implement the three pieces** with the signatures above.
- [ ] **Step 2: Make `ScrollReveal` content readable without JS.**
  - Server HTML renders visible content: the hidden state applies only after `performanceProfile.ready` and only when `shouldAnimate`.
  - This covers Review Focus 2.
- [ ] **Step 3: Verify.** Run `npm run build && npm run lint`. Expected: both succeed.
- [ ] **Step 4: Commit** with `git commit -am "feat: add breath motion primitives"` (add the new files first).

---

### Task 4: Lanyard restyle, sway, look, turn

**Files:**
- Modify: `src/components/Lanyard.tsx`, `src/components/AdaptiveLanyard.tsx`

**Interfaces:**
- Consumes: `BREATH_SECONDS` from `@/content/site`.
- New prop `turnRef?: React.MutableRefObject<number>` on both `Lanyard` and `AdaptiveLanyard` (passed straight through).
  - Its value is 0–1 and is written by the hero's dive.
  - 0 means the front faces the viewer; 1 means it has turned 180°.
- New prop `backLines?: string[]` on both components, drawn on the card back when `backImage` is absent.

- [ ] **Step 1: Restyle the strap** in `DEFAULT_WOVEN_STRAP_PATTERN`:
  - navy gradient `#0B2A66 → #082052 → #05163A`;
  - cream ribbing at 0.10 alpha;
  - cream edge pinstripes at 0.5 alpha (replacing the gold);
  - repeating text `"ARVIN F. BAÑES   ✦   "` in `600 22px sans-serif`, cream.
- [ ] **Step 2: Restyle the card meta text** in `drawSkeuomorphicCard`.
  - The lines become `ARVIN F. BAÑES`, `AI-POWERED WEB & MOBILE APPS`, `ILOILO, PH`.
  - Use navy text on the card body.
  - When `isBack` and `backLines` is given, fill the back rect with navy and draw each line in cream, centered.
- [ ] **Step 3: Add the idle sway** in `Band`'s `useFrame`. When not dragged:
  - call `cardRef.current.resetForces(true)`;
  - then call `addForce({ x: Math.sin(t * 2 * Math.PI / BREATH_SECONDS) * SWAY_FORCE, y: 0, z: 0 }, true)`.
  - Add `const SWAY_FORCE = 0.2 // ponytail: hand-tuned; raise if the sway is invisible, lower if it swings`.
- [ ] **Step 4: Add look + turn** by replacing the y-angular-velocity spring with:

```ts
const look = state.pointer.x * 0.35;                         // radians toward cursor
const turn = (turnRef?.current ?? 0) * Math.PI;              // dive turns the card
const targetQy = Math.sin((turn + look) / 2);                // rot holds quaternion x/y/z
cardRef.current.setAngvel({ x: ang.x, y: ang.y - (rot.y - targetQy) * 0.25, z: ang.z });
```

- [ ] **Step 5: Verify in the browser.**
  - Start the preview (`npm run dev`, via `.claude/launch.json`) on the stub page.
  - Temporarily render `<AdaptiveLanyard frontImage={profile.portraitUrl} backLines={[profile.currently]} />`.
  - Expected:
    - the strap is navy with cream text;
    - the card sways slowly with no input;
    - dragging still works;
    - no console errors.
  - Remove the temporary render.
- [ ] **Step 6: Commit** with `git commit -am "feat: restyle lanyard with breath sway and turn"`.

---

### Task 5: Nav + Hero + the dive

**Files:**
- Create: `src/components/Nav.tsx`, `src/components/Hero.tsx`, `src/components/LocalTime.tsx`, `src/components/Star.tsx`
- Modify: `src/app/page.tsx`, `src/app/layout.tsx` (render `<Nav />`)

**Interfaces:**
- Consumes: `profile`, `formatLocalTime`, `BREATH_SECONDS`, `AdaptiveLanyard` (`turnRef`, `backLines`), `setNavTone`, `useMagnet`.
- `<Star className? twinkle?: boolean />` is the inline SVG four-point star in `currentColor`. With `twinkle`, it adds `.breathe-pulse`.
- `<LocalTime />` renders `formatLocalTime(new Date())`.
  - It renders an empty span with fixed `min-width` until mounted, which avoids a hydration mismatch.
  - It updates every 30s.
- `Nav`:
  - fixed top bar: `Star` + name on the left;
  - right side: `Work` (`#work`), `About` (`#about`), `Contact` (`#contact`), `Résumé` (`profile.resumeUrl`, `target="_blank"`), each wrapped with `useMagnet`;
  - colors come from `html[data-nav-tone]`;
  - an IntersectionObserver with rootMargin `0px 0px -95% 0px` calls `setNavTone(section.dataset.tone)` for every `section[data-tone]`;
  - on phones, links collapse to `Work · Contact`.

- [ ] **Step 1: Build the static Hero layout** (`<section id="top" data-tone="cream">`):
  - left column: `h1.font-serif` name with `.breathe-scale`, plus `<Star twinkle>`;
  - headline paragraph, and a line with `profile.currently` · Iloilo · `<LocalTime />`;
  - right column: `AdaptiveLanyard` with `turnRef` and `backLines={[profile.currently]}`;
  - on phones the columns stack with the lanyard below;
  - add a `.dive-panel` div: navy, 300vmax square, rotated −35°, positioned fully offscreen bottom-left, `aria-hidden`.
- [ ] **Step 2: Add the dive** in a `useLayoutEffect` with `gsap.registerPlugin(ScrollTrigger)` and `gsap.matchMedia()`, under `(prefers-reduced-motion: no-preference)` only:
  - a timeline with `scrollTrigger: { trigger: hero, pin: true, start: 'top top', end: '+=100%', scrub: true, onUpdate: s => { turnRef.current = s.progress; setNavTone(s.progress > 0.5 ? 'navy' : 'cream'); } }`;
  - tween `.dive-panel` so it sweeps across the hero to fully cover it at progress 1;
  - fade the text column to 0 over progress 0.3–0.7;
  - revert the `matchMedia` context on unmount.
- [ ] **Step 3: Render** `<Hero />` in `page.tsx`, followed by a temporary `<section id="work" data-tone="navy" className="h-screen bg-navy" />`.
- [ ] **Step 4: Verify in the browser at 1440px.**
  - Expected:
    - scrolling one viewport sweeps navy diagonally;
    - the card turns to its back;
    - the nav flips to cream text past halfway;
    - the pin releases into the navy section;
    - no console errors.
  - With reduced motion emulated, check via `javascript_tool`:
    - no `.pin-spacer` element exists;
    - the hero text is fully visible.
- [ ] **Step 5: Verify at 375px and 320px.** At each width, run `document.documentElement.scrollWidth <= innerWidth` in `javascript_tool`. Expected: `true` (Review Focus 3).
- [ ] **Step 6: Commit** with `git add -A && git commit -m "feat: hero dive and nav"`.

---

### Task 6: Selected work

**Files:**
- Create: `src/components/WorkList.tsx`
- Modify: `src/app/page.tsx` (replace the temporary navy section)

**Interfaces:**
- Consumes: `projects`, `ScrollReveal`, `DiagonalEdge`.

- [ ] **Step 1: Build `<section id="work" data-tone="navy">`.**
  - Heading: `Selected work`.
  - One `<a href={`/work/${slug}/`}>` row per project inside `ScrollReveal`, staggered by 80ms × index.
  - Each row shows the two-digit number, the serif `title`, the `outcome`, `stack.join(' · ')`, and the `year`.
  - Rows are separated by cream/20 hairlines.
  - The `coverImage` sits in a fixed-size frame on the right.
  - Visibility with `@media (hover: hover)`:
    - the frame shows on row hover/focus, with opacity 0→1;
    - the image inside uses `.breathe-drift`.
  - With `(hover: none)`, the image shows as an inline thumbnail on every row (Review Focus 1).
  - End with `<DiagonalEdge to="cream" />`.
- [ ] **Step 2: Verify in the browser.**
  - Desktop: hover shows a drifting cover, and Tab focus shows it too.
  - Phone preset: thumbnails are visible without any interaction.
  - Run the 320px `scrollWidth` check. Expected: `true`.
- [ ] **Step 3: Commit** with `git add -A && git commit -m "feat: selected work list"`.

---

### Task 7: About + Path

**Files:**
- Create: `src/components/About.tsx`, `src/components/Path.tsx`
- Modify: `src/app/page.tsx`

**Interfaces:**
- Consumes: `profile.bio`, `profile.services`, `skillCategories`, `timeline`, `certs`, `ScrollReveal`.

- [ ] **Step 1: Build `About`** (`<section id="about" data-tone="cream">`):
  - Bio paragraphs, each its own `ScrollReveal`, staggered 120ms.
  - A `What I can build for you` list from `services`.
  - The four `skillCategories` as label plus comma-joined skills. No bars, no percentages.
- [ ] **Step 2: Build `Path`** (`<section data-tone="cream">`):
  - Left: a 1px navy vertical line whose `scaleY` goes 0→1, scrubbed by ScrollTrigger from `top 70%` to `bottom 70%`. Origin top; inside `gsap.matchMedia` no-preference only. Without motion it renders at full scale.
  - Each `timeline` entry shows `period`, `role`, `org`, and `description`. The `now` entry's dot uses `.breathe-pulse`.
  - Below: a `Certifications` list of `title — issuer, date`. Entries with a `url` link to it in a new tab.
  - End with `<DiagonalEdge to="navy" />`.
- [ ] **Step 3: Verify in the browser.**
  - The line draws as you scroll, and the thesis dot pulses.
  - Cert links open their PDFs.
  - With reduced motion, the line is fully drawn and nothing pulses.
- [ ] **Step 4: Commit** with `git add -A && git commit -m "feat: about and path sections"`.

---

### Task 8: Contact

**Files:**
- Modify: `src/components/ContactForm.tsx` (trim + restyle), `src/app/page.tsx`

**Interfaces:**
- Consumes: `profile.social`, `profile.resumeUrl`, `Star`, `useMagnet`.

- [ ] **Step 1: Trim `ContactForm`.**
  - Remove `useTheme`, the Firebase backup block, and the custom reveal observer.
  - Keep the Web3Forms submit logic, the missing-key error and the copy-email button.
  - Disable the submit button while `status === 'submitting'`.
  - Clear the fields only on success, so typed text survives errors (Review Focus 4).
  - Keep the `<section id="contact">` root, now with `data-tone="navy"`.
- [ ] **Step 2: Restyle the section.**
  - Closing line `Let's build something.` in serif with `.breathe-scale` and `<Star twinkle>`.
  - Email with copy, then the form: underline-only cream inputs with visible labels.
  - The send button uses `useMagnet` and a `.breathe-pulse` glow layer behind it.
  - Then social links and résumé link, and a footer line `© 2026 Arvin F. Bañes`.
- [ ] **Step 3: Verify in the browser.**
  - The form is fully keyboard-usable (Tab order goes name → email → brief → send, with visible focus).
  - With `NEXT_PUBLIC_WEB3FORMS_KEY` unset, submitting shows the "temporarily unavailable" error and keeps the typed text.
- [ ] **Step 4: Commit** with `git add -A && git commit -m "feat: contact section"`.

---

### Task 9: Case study pages

**Files:**
- Modify: `src/app/work/[slug]/page.tsx` (full rewrite, server component)

**Interfaces:**
- Consumes: `projects`, `getProject`, `getNextProject`, `Star`.

- [ ] **Step 1: Set up static generation.**
  - `generateStaticParams` comes from `projects`.
  - Add `export const dynamicParams = false`.
  - `generateMetadata` sets the title to `` `${title} — Arvin F. Bañes` ``.
  - `notFound()` when `getProject` misses.
- [ ] **Step 2: Build the page layout** (`<main>`, cream, `data-tone="cream"` sections):
  - a back link `← All work` to `/#work`;
  - serif `title`, then a meta row: `role` · `year` · `stack`;
  - `Problem`, `What I built`, `Result` as three labeled blocks;
  - `images` stacked full width;
  - live/GitHub links only when defined;
  - a navy footer band linking to `getNextProject(slug)`.
- [ ] **Step 3: Verify** with `npm run build`.
  - Expected: `out/work/<slug>/index.html` exists for every project.
  - `out/work/nope/` does not exist, and `out/404.html` exists (Review Focus 5).
  - In the browser, `/work/ai-quiz-engine/` loads directly and the next-project link works.
- [ ] **Step 4: Commit** with `git add -A && git commit -m "feat: case study template"`.

---

### Task 10: Final verification

- [ ] **Step 1: Run the checks.** Run `npm test && npm run lint && npm run build`. Expected: all pass.
- [ ] **Step 2: Check every page in the browser.**
  - Pages: home and every case study, at 1440px, 375px and 320px.
  - On each, `read_console_messages` with `onlyErrors` returns nothing, and the `scrollWidth` check returns `true`.
- [ ] **Step 3: Recheck reduced motion and touch.**
  - Emulate reduced motion and repeat on home: no pin, nothing invisible, no `.breathe-*` animation running (`getComputedStyle(el).animationName === 'none'`).
  - Mobile preset: the lanyard tier is `balanced` or `static`, and dragging the page over the lanyard scrolls it.
- [ ] **Step 4: Report.** List anything failing with its output. Do not push. The user decides on merging `redesign` into `main`, which triggers the Pages deploy.
