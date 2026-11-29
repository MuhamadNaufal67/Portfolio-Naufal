# Portfolio "Terminal Dekripsi" Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build Naufal's static portfolio site whose hero is a "terminal dekripsi" that scrambles then locks into one project, above an always-visible, JS-free project list.

**Architecture:** Next.js App Router, every page statically generated. Content lives in JSON files under `content/`, validated by zod at build time (build fails on bad data). Hero logic (deck order, scramble frames, phase machine) is pure TypeScript in `src/lib/reel.ts`, separate from the `useDecrypt` hook and the visual components, so other skins can be added later.

**Tech Stack:** Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4 (`@tailwindcss/postcss`), zod 4, Vitest 5, `next/font` (Inter, JetBrains Mono).

**Spec:** Claude Doc "Desain Portofolio Naufal (Terminal Dekripsi)", https://claude.ai/artifact/46cprfhcqKgLjeH2WQWsZu (approved by Naufal: "setuju", 2026-11-29).

## Global Constraints

- Site copy is English; no backend, CMS, login, contact form, blog, analytics, or light/dark toggle.
- No environment variables, API keys, or external services. Nothing secret in the repo.
- Colors (exact): `bg #0A0D0B`, `surface #111612`, `border #1E2A21`, `text #D7E3D9`, `muted #8A9A8E`, `accent #3DDC84`, `amber #FFB454`.
- Fonts: Inter (700 hero title `clamp(2.25rem, 5vw, 3.75rem)`/1.05; 600 section titles 28px/1.2; 400 body 16px/1.6) and JetBrains Mono 500 (terminal, labels, buttons 14px; labels 12px uppercase, letter-spacing 0.08em). Loaded via `next/font`.
- Layout: container max 1120px centered; section spacing 96px desktop / 64px mobile; spacing in multiples of 4px; cards radius 12px, 1px `border`, hover border `accent` at 40% opacity; terminal panel max 760px, radius 14px, 36px title bar text `naufal@portfolio ~`; focus ring 2px `accent`, offset 2px.
- Contrast of `text` and `muted` on `bg` must be >= 4.5:1, asserted by a test.
- Hero: scramble 1.2 s, lock left-to-right with 120 ms stagger, `reelName` max 16 chars (`[A-Z0-9 ]`), counter text `n/N proyek`, no repeats until all projects shown. `prefers-reduced-motion`: no spin, result locks instantly. Result announced via `aria-live="polite"`. No JS: static hero text; Work list complete.
- Project statuses (4): `live` (Live Demo + Repo; needs `liveUrl` and `repoUrl`), `repo` (Repo only; needs `repoUrl`, forbids `liveUrl`), `demo` (Live Demo only; needs `liveUrl`, forbids `repoUrl`), `private` (no buttons; forbids both). `summary` <= 120 chars, one sentence.
- Certificates: image only on page (PDF optional download); no Verify button; `issued` format `YYYY-MM`. Never invent certificate, experience, or project facts: entries without confirmed data are not created.
- SARPAS stays generic: no institution name anywhere (no "BP3IP").
- Commits: Claude never runs `git commit` here. Naufal commits and pushes under his own identity; no `Co-Authored-By`/`Claude-Session` trailers, no Claude contributor entries. "Checkpoint" steps below are for Naufal.
- Deployment target: Vercel Hobby, `*.vercel.app`. Do not touch the SIMAKSI or Peminjaman Alat repos.

## Review Focus

1. Project JSON with unknown or missing `stack` (WargaKu, MooRool) renders without a stray separator or crash; the terminal receipt omits the stack line.
2. Only one project exists (or zero): deck never loops forever; hero degrades to a static message when `N = 0`.
3. A section with no entries (Experience, Certificates now) is omitted along with its nav link instead of showing an empty heading.
4. Key press during spin or lock: ignored (no double start, no counter skipping).
5. `reelName` with lowercase/emoji/over-16 chars or a `liveUrl` that is not `https://`: build fails with a readable message.

---

### Task 1: Scaffold, tokens, and contrast test

**Files:**
- Create: `package.json`, `tsconfig.json`, `next.config.ts`, `postcss.config.mjs`, `vitest.config.ts`, `.gitignore`, `src/app/globals.css`, `src/lib/tokens.ts`
- Test: `tests/tokens.test.ts`

**Interfaces:**
- Produces: `tokens: { bg, surface, border, text, muted, accent, amber }` (hex strings) and `contrastRatio(a: string, b: string): number` in `src/lib/tokens.ts`; CSS variables `--color-*` and Tailwind theme names `bg surface border text muted accent amber` in `globals.css` mirroring `tokens`.

- [ ] **Step 1: Write the failing test** `tests/tokens.test.ts`: `contrastRatio(tokens.text, tokens.bg) >= 4.5`, `contrastRatio(tokens.muted, tokens.bg) >= 4.5`, `contrastRatio(tokens.accent, tokens.bg) >= 4.5`, `contrastRatio("#000000","#FFFFFF")` equals 21 (toBeCloseTo).
- [ ] **Step 2: Run** `npx vitest run tests/tokens.test.ts` — Expected: FAIL (module missing).
- [ ] **Step 3: Scaffold** by hand (no `create-next-app`, to avoid template styling): dependencies `next react react-dom zod`; dev `typescript @types/node @types/react @types/react-dom tailwindcss @tailwindcss/postcss vitest`; scripts `dev`, `build`, `start`, `test` (`vitest run`), `typecheck` (`tsc --noEmit`). `.gitignore` includes `node_modules`, `.next`, `.env*`, `*.pem`.
- [ ] **Step 4: Implement** `contrastRatio` per WCAG relative luminance in `src/lib/tokens.ts`; define the Tailwind 4 `@theme` block in `globals.css` with the exact colors.
- [ ] **Step 5: Run** `npm test` — Expected: PASS.
- [ ] **Step 6: Checkpoint (Naufal commits).**

### Task 2: Content schema, loader, and seed data

**Files:**
- Create: `src/lib/schema.ts`, `src/lib/content.ts`, `content/projects/{simaksi-gunung,peminjaman-alat,sarpas,wargaku,moorool}.json`, `content/experience/.gitkeep`, `content/certificates/.gitkeep`
- Test: `tests/schema.test.ts`, `tests/content.test.ts`

**Interfaces:**
- Produces (`schema.ts`): `projectSchema`, `experienceSchema`, `certificateSchema` (zod); types `Project`, `Experience`, `Certificate`; `type ProjectStatus = "live" | "repo" | "demo" | "private"`; `projectButtons(p: Project): { label: "Live Demo" | "Repo"; href: string }[]`.
- Produces (`content.ts`): `getProjects(): Project[]` (sorted by `order`), `getExperience(): Experience[]`, `getCertificates(): Certificate[]`, each reading `content/<kind>/*.json`, validating, and throwing an error naming the file on failure. `Project` = `{ slug, title, reelName, summary, stack: string[], status, liveUrl?, repoUrl?, order }` (slug from filename).
- Experience = `{ role, org, period, summary, certificate? }`; Certificate = `{ title, issuer, issued: "YYYY-MM", image, pdf? }`.

- [ ] **Step 1: Write failing tests** `tests/schema.test.ts`: for each of the 4 statuses one valid case and one invalid case (e.g. `live` without `repoUrl`, `repo` with `liveUrl`, `demo` with `repoUrl`, `private` with either url); `reelName` rejects `"a"`, 17 chars, `"ÉMOJI 😀"`; `summary` rejects 121 chars; `liveUrl` rejects `http://` and non-URL; `stack: []` is valid; `projectButtons` returns `[Live Demo, Repo]` for live, `[Repo]` for repo, `[Live Demo]` for demo, `[]` for private. `tests/content.test.ts`: `getProjects()` returns 5 entries with unique `reelName`s and ascending `order`; no project text contains "BP3IP"; `getExperience()` and `getCertificates()` return `[]` when only `.gitkeep` exists.
- [ ] **Step 2: Run** `npx vitest run tests/schema.test.ts tests/content.test.ts` — Expected: FAIL.
- [ ] **Step 3: Implement** `projectSchema` as a zod object plus `superRefine` enforcing the status/URL rules from Global Constraints with per-field messages; loader uses `fs.readdirSync` over `content/<kind>` (ignores non-`.json`).
- [ ] **Step 4: Seed data** (only what Naufal confirmed; English one-line summaries, <=120 chars): SIMAKSI Gunung `repo`, repoUrl `https://github.com/MuhamadNaufal67/simaksi-gunung`, stack `["Laravel","PHP"]`; Peminjaman Alat `private`, stack `["Laravel","PHP"]`; SARPAS `private`, generic summary, stack `["Django","Python"]`; WargaKu `demo`, liveUrl `https://wargaku-rt.vercel.app/`, stack `[]`; MooRool `demo`, liveUrl `https://moorool-web.vercel.app`, stack `[]`. `reelName`s: `SIMAKSI GUNUNG`, `PEMINJAMAN ALAT`, `SARPAS`, `WARGAKU`, `MOOROOL`. Tel-U Collab, experience, and certificate files are NOT created (details pending).
- [ ] **Step 5: Run** `npm test` — Expected: PASS.
- [ ] **Step 6: Checkpoint (Naufal commits).**

### Task 3: Hero logic (pure)

**Files:**
- Create: `src/lib/reel.ts`
- Test: `tests/reel.test.ts`

**Interfaces:**
- Produces:
  - `type Rng = () => number`
  - `createDeck(n: number, rng: Rng, avoidFirst?: number): number[]` — a shuffled permutation of `0..n-1`; if `avoidFirst` given and `n > 1`, the first element is never `avoidFirst`.
  - `nextProject(state: DeckState, n: number, rng: Rng): { index: number; state: DeckState }` where `DeckState = { deck: number[]; shown: number; last: number | null }`; `shown` is the count since the cycle began (drives `n/N`, wraps to 1 when a new cycle starts).
  - `scrambleFrame(target: string, locked: number, rng: Rng): string` — first `locked` chars equal target, the rest random from `"ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#$%&@"`, spaces preserved.
  - `lockedAt(elapsedMs: number, length: number): number` — 0 until 1200 ms, then +1 per 120 ms, capped at `length`.
  - `type Phase = "idle" | "spinning" | "locked" | "printed"` and `reduce(phase: Phase, event: "press" | "spinDone" | "lockDone" | "printDone", reducedMotion: boolean): Phase` — `press` is only accepted from `idle`/`printed`; with `reducedMotion` `press` goes straight to `printed`.
  - `counterLabel(shown: number, n: number): string` -> `"3/5 proyek"`.

- [ ] **Step 1: Write failing tests** (seeded rng): permutation property for n=1..8; no repeat of any index within a cycle; across a cycle boundary the first of the new deck differs from the previous last when `n > 1`; `n=1` always returns 0 and counter stays `1/1`; `n=0` throws a clear error; `scrambleFrame("AB C", 2, rng)` starts with `"AB"` and keeps the space at index 2; `lockedAt(1199,5)=0`, `lockedAt(1200,5)=1`, `lockedAt(1320,5)=2`, `lockedAt(99999,5)=5`; `reduce("spinning","press",false)==="spinning"` (ignored); `reduce("idle","press",true)==="printed"`; `counterLabel(3,5)==="3/5 proyek"`.
- [ ] **Step 2: Run** `npx vitest run tests/reel.test.ts` — Expected: FAIL.
- [ ] **Step 3: Implement** the functions above with Fisher-Yates and no module-level state.
- [ ] **Step 4: Run** `npm test` — Expected: PASS.
- [ ] **Step 5: Checkpoint (Naufal commits).**

### Task 4: Hero UI (hook, terminal panel, receipt)

**Files:**
- Create: `src/hooks/useDecrypt.ts`, `src/components/Hero.tsx`, `src/components/TerminalPanel.tsx`, `src/components/ProjectButtons.tsx`
- Test: `tests/projectButtons.test.tsx` (renders to static markup via `react-dom/server`)

**Interfaces:**
- Consumes: `Project`, `projectButtons` (Task 2); everything from `reel.ts` (Task 3).
- Produces: `useDecrypt(projects: Pick<Project,"reelName">[]): { phase: Phase; display: string; index: number | null; counter: string; press(): void }` (client hook; uses `requestAnimationFrame`, reads `matchMedia("(prefers-reduced-motion: reduce)")`, ignores `press` unless allowed by `reduce`); `<Hero projects={Project[]} />` (client); `<ProjectButtons project={Project} />` (server-safe; renders anchors with `target="_blank" rel="noopener noreferrer"`, nothing for `private`).

- [ ] **Step 1: Write failing test:** `ProjectButtons` markup contains `Live Demo` and `Repo` links for `live`, only `Repo` for `repo`, only `Live Demo` for `demo`, and no `<a` for `private`; all external links include `rel="noopener noreferrer"`.
- [ ] **Step 2: Run** `npx vitest run tests/projectButtons.test.tsx` — Expected: FAIL.
- [ ] **Step 3: Implement** `ProjectButtons` using `projectButtons()`.
- [ ] **Step 4: Implement** `useDecrypt`: while `spinning`, each rAF tick computes `locked = lockedAt(elapsed, len)` and sets `display = scrambleFrame(...)`; when `locked === len` -> `locked` then `printed`; the `reelName` target comes from `nextProject`. Guard: when `projects.length === 0` hook returns `phase "idle"` and `press` is a no-op.
- [ ] **Step 5: Implement** `TerminalPanel` (title bar `naufal@portfolio ~`, monospace line with blinking cursor in idle, `DECRYPT` button that is a real `<button>`, Enter/Space work natively, `aria-live="polite"` region announcing `"<title>: <summary>"` only once `printed`, counter text, receipt card with name, summary, stack line only if `stack.length > 0`, and `ProjectButtons`). `Hero`: heading "Hi, I'm Naufal.", one identity line ("Information Systems student at Telkom University Jakarta and lab assistant for Information Systems Security."), terminal panel; if `projects.length === 0` render only the heading and identity line. Blink and spin CSS disabled under `prefers-reduced-motion`.
- [ ] **Step 6: Run** `npm test` and `npm run typecheck` — Expected: PASS.
- [ ] **Step 7: Checkpoint (Naufal commits).**

### Task 5: Page sections and layout

**Files:**
- Create: `src/app/layout.tsx`, `src/app/page.tsx`, `src/components/{Header,Footer,Section,ProjectCard,Work,Experience,Certificates,Contact}.tsx`, `src/lib/site.ts`
- Test: `tests/page.test.tsx`

**Interfaces:**
- Consumes: loaders (Task 2), `Hero` (Task 4), `ProjectButtons`.
- Produces: `site = { name, email, linkedin, github }` in `src/lib/site.ts` (email `muhamadnaufalnazih@gmail.com`, LinkedIn `https://www.linkedin.com/in/muhamad-naufal-nazih-59328b312`, GitHub `https://github.com/MuhamadNaufal67`; no Instagram until Naufal confirms); `navItems(hasExperience: boolean, hasCertificates: boolean): {label: string; href: string}[]` always containing Work and Contact; Experience/Certificates only when present.

- [ ] **Step 1: Write failing test** `tests/page.test.tsx`: server-render `<Work projects={getProjects()} />` and assert every `title` appears in the markup without any client script; `navItems(false,false)` returns exactly Work and Contact; `navItems(true,true)` returns Work, Experience, Certificates, Contact in that order; `Experience` and `Certificates` render `null` for empty arrays; `Contact` markup has `mailto:muhamadnaufalnazih@gmail.com`.
- [ ] **Step 2: Run** `npx vitest run tests/page.test.tsx` — Expected: FAIL.
- [ ] **Step 3: Implement** components and layout: `next/font` for Inter and JetBrains Mono, `<html lang="en">`, metadata title "Muhamad Naufal Nazih — Portfolio" with description, skip-link, `Header` sticky with nav anchors, `Section` wrapper with `id` and the 96/64px spacing, `ProjectCard` shows title, summary, stack chips (only if non-empty), a small `private` label in `amber`, and buttons. `Certificates` cards use `next/image` with explicit width/height and an alt equal to the title.
- [ ] **Step 4: Run** `npm test`, `npm run typecheck`, `npm run build` — Expected: all pass; build output lists `/` as static (`○`).
- [ ] **Step 5: Checkpoint (Naufal commits).**

### Task 6: Verification

**Files:**
- Modify: `README.md` (create), `src/app/robots.ts`, `src/app/sitemap.ts` only if base URL known (skip otherwise)

- [ ] **Step 1:** Run `npm run build && npx next start` and fetch `/` with `curl`; Expected: HTML contains all five project titles and `<h1>`; no `NaN`/`undefined` strings.
- [ ] **Step 2:** Run `grep -rniE "(api[_-]?key|secret|token|password|BP3IP)" --exclude-dir=node_modules --exclude-dir=.next --exclude=package-lock.json .` Expected: no matches except test fixtures that assert the absence of "BP3IP" (those are allowed by name).
- [ ] **Step 3:** Measure initial JS/HTML transfer of `/` gzip (`curl --compressed -w '%{size_download}'` plus the listed chunks); Expected: < 250 KB.
- [ ] **Step 4:** Write `README.md`: run commands, how to add a project (copy a JSON in `content/projects`), the four statuses, how to add certificates (redact NIM, certificate number, QR; strip PDF metadata), Vercel import steps.
- [ ] **Step 5: Checkpoint (Naufal commits, pushes, imports repo to Vercel).**

## Self-review notes

- Spec coverage: statuses/validation -> T2; hero states, reduce-motion, aria-live, no-JS -> T3/T4/T5; sections and nav -> T5; palette, fonts, layout, contrast -> T1/T5; privacy rules and secrets scan -> T2/T6; acceptance checklist items needing a browser (Lighthouse >= 90/95/95, 360-1440px, keyboard-only walk) cannot run in this environment and are listed for Naufal after deploy.
- Placeholders by design: avatar, photo, Instagram, Tel-U Collab, experience, certificates are intentionally absent until Naufal supplies data; sections hide when empty.
- My calls (not in the approved doc): omit empty sections and their nav links; allow `stack: []`; stack for SIMAKSI/Peminjaman/SARPAS limited to framework names only; no Claude-run commits.
