# LearnDir — Implementation Plan

## Goal Description

Build **LearnDir**, a fast, personal fullstack engineering learning directory backed by a Git-friendly Markdown dataset and built with **Astro**. The goal is to give you a single, curated, searchable hub when preparing for coding assessments (like HackerRank, HackerEarth, Codility, CodeSignal), frontend machine-coding rounds, system design interviews, SQL/backend drills, or everyday skill sharpening.

The repository itself is the source of truth: every resource lives as a Markdown file with validated frontmatter metadata and a free-form Markdown body for your personal study notes. It runs locally with one command (`pnpm dev`) and deploys automatically as a static site to GitHub Pages.

---

## How Astro's Zero-JS & Islands Model Works Here

Astro is a **static-first** framework:

1. **Zero JS by default**: At build time (`pnpm build`), Astro compiles all `.astro` components and Markdown files into plain HTML and CSS inside `dist/`. No React, Vue, or SPA router runtime is shipped to the browser. Pages like `/resources/codesignal` (your resource detail + personal notes view) ship **0 KB of framework JavaScript**.
2. **Islands (selective hydration)**: When a page needs interactivity, you isolate only the interactive piece instead of hydrating the entire page. For LearnDir, we do not even need a UI framework runtime (React/Preact/Svelte):
   - Astro renders the entire resource directory grid as real, crawlable, instant-loading HTML at build time.
   - A small, type-checked vanilla TypeScript module (`~3–4 KB` gzipped) enhances the directory page to handle instant search, multi-facet filtering, URL query-param syncing, and optional `localStorage` bookmarks/status.
   - Because filtering toggles visibility and ordering on pre-rendered DOM cards (or lightweight client index), first paint is instant and the site stays ultra-slim.

```mermaid
flowchart LR
    MD["src/content/resources/*.md<br/>(Frontmatter + Personal Notes)"] --> ZOD["Zod Schema Validation<br/>(src/content.config.ts)"]
    ZOD --> ASTRO["Astro Static Build<br/>(pnpm build)"]
    ASTRO --> HTML["dist/index.html<br/>(Pre-rendered Directory Grid)"]
    ASTRO --> DETAIL["dist/resources/*/index.html<br/>(0-JS Notes Detail Pages)"]
    HTML --> JS["Tiny Vanilla TS Controller<br/>(Search, Filter, URL Sync, Theme)"]
    ASTRO --> GHP["GitHub Pages / Local Preview"]
```

---

## User Review Required

> [!IMPORTANT]
> **Ready to build once you confirm:**
> 1. **Interactive features**: Plan includes **Quick Prep Presets**, **URL Query-Param Sync**, and **Local-Only Bookmarks & Progress Status** (`To Try`, `In Progress`, `Practiced`) persisted in `localStorage` with JSON Export/Import.
> 2. **Deployment flexibility (GitHub Pages + Own Hosting)**:
>    - All internal routes and asset paths will use `import.meta.env.BASE_URL` so the exact same build works at **`/`** (local `pnpm dev`, custom subdomain, or static upload to your own hosting) AND at **`/learndir/`** (`https://aserron.github.io/learndir/` via GitHub Actions).
>    - `pnpm build` outputs a self-contained static `dist/` folder that can be deployed either automatically via GitHub Pages or directly uploaded to your hosting (`public_html` / subdomain root) without needing a running Node.js or PHP process.

---

## Proposed Architecture & Changes

### 1. Project Foundation & Configuration

Initialize a clean Astro 5 project using `pnpm` (no unnecessary integrations or heavy UI frameworks).

#### [NEW] [package.json](../../../package.json)
- Dependencies: `astro` (latest v5), `zod` (bundled via `astro:content`).
- DevDependencies: `typescript`, `@astrojs/check` (for strict type & content-schema checking).
- Scripts:
  - `dev`: `astro dev` (runs locally at `http://localhost:4321`)
  - `build`: `astro check && astro build` (validates all Markdown frontmatter + TypeScript before emitting `dist/`)
  - `preview`: `astro preview` (serves built static files locally)
  - `new:resource`: `node scripts/new-resource.mjs` (interactive helper to scaffold a new `.md` resource file)

#### [NEW] [astro.config.mjs](../../../astro.config.mjs)
- `output: 'static'`
- Configurable `site` and `base` via env vars (`ASTRO_SITE`, `ASTRO_BASE`) so `pnpm dev` runs at `/` while GitHub Actions automatically sets the repository subpath if deploying to GitHub Pages.

#### [NEW] [tsconfig.json](../../../tsconfig.json)
- Extends `astro/tsconfigs/strict`.

#### [NEW] [.github/workflows/deploy.yml](../../../.github/workflows/deploy.yml)
- Official `withastro/action` + `actions/deploy-pages` workflow triggered on push to `main` or manual `workflow_dispatch`.

---

### 2. Data Layer: Content Collections & Curated Dataset

#### [NEW] [src/content.config.ts](../../../src/content.config.ts)
Defines the `resources` collection using Astro's Content Layer (`glob` loader pointing to `src/content/resources/**/*.md`) with strict Zod validation:

```ts
import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

export const DOMAINS = [
  'algorithms-assessments',
  'frontend',
  'backend-databases',
  'system-design',
  'devops-cloud-security',
  'architecture-craft',
] as const;

export const RESOURCE_TYPES = [
  'assessment-platform',
  'interactive-drill',
  'project-challenge',
  'sandbox-lab',
  'guide-reference',
] as const;

export const DIFFICULTIES = ['beginner', 'intermediate', 'advanced', 'all-levels'] as const;
export const PRICING = ['free', 'freemium', 'paid'] as const;

const resources = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/resources' }),
  schema: z.object({
    title: z.string(),
    url: z.string().url(),
    summary: z.string().max(220),
    domain: z.enum(DOMAINS),
    resourceType: z.enum(RESOURCE_TYPES),
    difficulty: z.enum(DIFFICULTIES),
    pricing: z.enum(PRICING),
    topics: z.array(z.string()).min(1),
    languages: z.array(z.string()).default([]),
    bestFor: z.array(z.enum([
      'coding-interview',
      'frontend-machine-coding',
      'system-design-prep',
      'sql-db-drills',
      'ops-debugging',
      'daily-sharpening',
      'deep-study',
    ])).min(1),
    featured: z.boolean().default(false),
    lastVerified: z.string(), // YYYY-MM-DD
  }),
});

export const collections = { resources };
```

#### [NEW] `src/content/resources/*.md` (32+ Curated & Enriched Resources)
Each file contains validated frontmatter plus structured personal notes sections (`## Why It's Useful`, `## Best Tracks / Starting Points`, `## Personal Notes`).

Initial curated catalog organized across 6 fullstack domains:
1. **Algorithms & Assessments (8)**:
   - `hackerrank.md` (HackerRank)
   - `hackerearth.md` (HackerEarth)
   - `codility.md` (Codility Lessons & Challenges)
   - `codesignal-practice.md` (CodeSignal Assessments & Practice)
   - `leetcode.md` (LeetCode)
   - `neetcode.md` (NeetCode Roadmap & Blind 75 / 150)
   - `exercism.md` (Exercism)
   - `codewars.md` (Codewars)
2. **Frontend & UI Engineering (6)**:
   - `greatfrontend.md` (GreatFrontEnd — UI & JS machine coding)
   - `bfe-dev.md` (BigFrontEnd.dev — JS/React/CSS coding challenges)
   - `frontend-mentor.md` (Frontend Mentor — real-world UI builds)
   - `type-challenges.md` (Type Challenges / TypeHero — TypeScript mastery)
   - `cssbattle.md` (CSSBattle — CSS layout & precision drills)
   - `web-dev.md` (web.dev — Core Web Vitals, modern HTML/CSS/PWA guides)
3. **Backend & Databases (6)**:
   - `codecrafters.md` (CodeCrafters — build Redis, Git, HTTP server from scratch)
   - `pgexercises.md` (PostgreSQL Exercises — interactive SQL drills)
   - `sqlbolt.md` (SQLBolt — interactive SQL lessons)
   - `use-the-index-luke.md` (Use The Index, Luke — SQL indexing & query performance)
   - `roadmap-sh.md` (roadmap.sh — Fullstack/Backend/System Design paths & projects)
   - `nodebestpractices.md` (Node.js Best Practices)
4. **System Design & Architecture (5)**:
   - `hello-interview.md` (Hello Interview — structured system design walkthroughs)
   - `system-design-primer.md` (The System Design Primer)
   - `bytebytego.md` (ByteByteGo — visual system design guides)
   - `high-scalability.md` (High Scalability / Real-world architecture studies)
   - `ddia-notes.md` (Designing Data-Intensive Applications — companion reference)
5. **DevOps, Cloud & Security (4)**:
   - `sadservers.md` (SadServers — interactive Linux & SRE troubleshooting)
   - `killercoda.md` (KillerCoda — interactive Kubernetes, Docker & Linux labs)
   - `portswigger-academy.md` (PortSwigger Web Security Academy — hands-on AppSec labs)
   - `overthewire.md` (OverTheWire — Linux/networking/security wargames)
6. **Testing, Patterns & Fullstack Craft (4)**:
   - `refactoring-guru.md` (Refactoring.Guru — design patterns & refactoring catalog)
   - `patterns-dev.md` (Patterns.dev — modern JS/rendering/performance patterns)
   - `playwright-docs.md` (Playwright Testing & E2E Guides)
   - `full-stack-open.md` (Full Stack Open — deep modern fullstack curriculum)

---

### 3. Visual Design & UI Architecture

To keep the interface sharp, focused, and genuinely pleasant to use daily:
- **Aesthetic Direction**: Developer workbench / technical index. **Dark-first** charcoal surface (`#0f1115` background, `#171a21` elevated cards, crisp `1px` borders `#262b36`, high-contrast `#f0f3f8` primary text) with a **single intentional warm amber/ochre accent** (`#e5a00d` in dark, `#b4690e` in light) reserved for active filters, focus rings, and primary actions. Full **light mode** parity (`#f8f9fb` / `#ffffff`) via CSS custom properties + `color-scheme: light dark`.
- **Typography**: Clean geometric sans (`IBM Plex Sans` or system UI stack with crisp kerning) paired with `IBM Plex Mono` solely for metadata counts, keyboard shortcut hints (`/`), and technical tags — never generic giant monospace headers.
- **No Slop / No Clutter**:
  - No fake stats, no decorative emoji, no purple-blue gradients, no glassmorphism blur stacks.
  - Real counts computed from the Markdown collection (e.g., `33 resources · 6 domains`).
  - Clean, scannable layout: compact top bar (brand + theme toggle + export/import button) → search bar with `/` shortcut + Quick Prep Preset bar → sticky/collapsible facet filter row (Domain, Type, Difficulty, Pricing, Saved-only) → responsive card grid where each card shows title, domain label, pricing/difficulty metadata, 1-line summary, topic tags, direct external launch link, "Notes" link to `/resources/<slug>`, and bookmark/status control.
  - Explicit **empty state** ("No resources match your current filters" with a one-click "Reset all filters" button).
  - Full **keyboard navigation** (`Tab`, `Enter`, `Space`, `/` to focus search, `Escape` to clear search or close dialogs) and WCAG AA contrast in both themes.

#### [NEW] [src/layouts/BaseLayout.astro](../../../src/layouts/BaseLayout.astro)
- Semantic HTML5 shell (`<header>`, `<main>`, `<footer>`), `<html lang="en">`, proper `<title>` and meta tags.
- Inline anti-FOUC theme initialization script in `<head>` reading `localStorage` (defaulting to dark, respecting saved preference).
- Loads global design tokens and base CSS.

#### [NEW] [src/styles/global.css](../../../src/styles/global.css)
- CSS custom properties for dark and light themes (`color-scheme` + `light-dark()`).
- Responsive grid, accessible focus-visible outlines, `prefers-reduced-motion` support, minimum 44px touch targets on mobile.

#### [NEW] [src/components/Header.astro](../../../src/components/Header.astro)
- Brand title (`LearnDir`), real total resource count, Dark/Light theme toggle button, and Backup/Restore (`<dialog>` modal for exporting/importing `localStorage` bookmarks & statuses as JSON).

#### [NEW] [src/components/FilterBar.astro](../../../src/components/FilterBar.astro)
- Search input with `/` keyboard hint and clear button.
- Quick Prep Preset buttons (e.g., *Coding Assessment*, *Frontend Machine Coding*, *System Design*, *SQL & DB*, *Free Only*).
- Domain filter tabs + compact native `<select>` controls for Resource Type, Difficulty, Pricing, and Saved/Status filter + active count & Reset button.

#### [NEW] [src/components/ResourceCard.astro](../../../src/components/ResourceCard.astro)
- Semantic `<article>` with `data-*` attributes for instant zero-framework client filtering.
- Direct external link (`target="_blank" rel="noopener noreferrer"`), internal link to `/resources/<slug>` for personal Markdown notes, bookmark toggle, and study-status selector.

#### [NEW] [src/scripts/directory.ts](../../../src/scripts/directory.ts)
- Lightweight TypeScript controller for:
  - Instant multi-facet filtering & text search across all cards.
  - Preset activation & active filter chip state.
  - Bidirectional URL query parameter sync (`history.replaceState`).
  - `localStorage` persistence for bookmarks and study status (`To Try` / `In Progress` / `Practiced`) + JSON Export/Import via native `<dialog>`.
  - Keyboard shortcuts (`/` to focus search, `Escape` to clear).

#### [NEW] [src/pages/index.astro](../../../src/pages/index.astro)
- Queries `getCollection('resources')`, sorts featured/alphabetically, computes domain counts, and renders the full directory statically.

#### [NEW] [src/pages/resources/[slug].astro](../../../src/pages/resources/%5Bslug%5D.astro)
- Uses `getStaticPaths()` to pre-render a dedicated zero-JS page for every Markdown resource.
- Shows full metadata (domain, type, difficulty, pricing, languages, topics, last verified date, direct "Open Resource" link) alongside the rendered Markdown personal notes body and a "Back to Directory" link.

#### [NEW] [scripts/new-resource.mjs](../../../scripts/new-resource.mjs)
- Small zero-dependency Node CLI (`pnpm new:resource`) that prompts for title, URL, domain, type, pricing, and topics, then writes a ready-to-edit `.md` file into `src/content/resources/`.

#### [NEW] [README.md](../../../README.md)
- Clear local run instructions (`pnpm install`, `pnpm dev`, `pnpm build`), how to add/edit resources (`pnpm new:resource` or creating a `.md` file), and GitHub Pages setup instructions.

---

## Verification Plan

### Automated Verification
1. **Schema & Type Check**: Run `pnpm exec astro check` to verify zero TypeScript errors and that all 32+ Markdown resource files conform strictly to the Zod schema.
2. **Production Static Build**: Run `pnpm build` to verify clean static HTML/CSS/JS output in `dist/` (confirming zero-JS detail pages and slim directory bundle).
3. **Link & Data Sanity Check**: Run a quick Node check against `src/content/resources/*.md` to verify no duplicate slugs/URLs and valid frontmatter across all files.

### Manual & Browser Verification
1. Start `pnpm preview` locally and inspect in a real browser across desktop (`1440px`) and mobile (`375px`) viewports:
   - Verify instant text search, `/` shortcut, domain tabs, dropdown filters, and Quick Prep Presets.
   - Verify empty-state UI when filters match 0 items and one-click Reset.
   - Verify URL query params persist across page reloads.
   - Verify bookmarks, status toggles, and JSON export/import modal (`Escape` and backdrop dismiss).
   - Verify Dark and Light themes both have crisp WCAG AA contrast and no flash on reload.
   - Verify clicking into `/resources/<slug>` renders the Markdown personal notes cleanly and navigates back smoothly.
   - Verify zero console errors and zero horizontal overflow on mobile.
