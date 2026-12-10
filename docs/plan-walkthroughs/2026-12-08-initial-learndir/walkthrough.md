# LearnDir Walkthrough

## What Was Built

**LearnDir** is set up as a static-first **Astro 5** directory backed by **Markdown Content Collections**.

### Core Architecture & Files
- **Content Schema & Taxonomy**:
  - [src/content.config.ts](../../../src/content.config.ts): Zod-validated `resources` collection loading `src/content/resources/**/*.md`.
  - [src/lib/taxonomy.ts](../../../src/lib/taxonomy.ts): Domain metadata, facet labels, 6 Quick Prep Presets, and `withBase()` helper so all internal routes work both at `/` and subpath deployments.
- **Curated & Enriched Catalog (33 Resources across 6 Domains)**:
  - **Algorithms & Assessments (8)**: HackerRank, HackerEarth, Codility, CodeSignal Practice, LeetCode, NeetCode, Exercism, Codewars.
  - **Frontend & UI (6)**: GreatFrontEnd, BigFrontEnd.dev (BFE.dev), Frontend Mentor, Type Challenges (TypeHero), CSSBattle, web.dev.
  - **Backend & Databases (6)**: CodeCrafters, PostgreSQL Exercises, SQLBolt, Use The Index Luke, roadmap.sh, Node.js Best Practices.
  - **System Design (5)**: Hello Interview, The System Design Primer, ByteByteGo, High Scalability, DDIA Companion & Notes.
  - **DevOps, Cloud & Security (4)**: SadServers, KillerCoda, PortSwigger Web Security Academy, OverTheWire.
  - **Testing & Craft (4)**: Refactoring.Guru, Patterns.dev, Playwright Testing Guides, Full Stack Open.
- **UI, Theme & Interactive Features**:
  - [src/layouts/BaseLayout.astro](../../../src/layouts/BaseLayout.astro) & [src/styles/global.css](../../../src/styles/global.css): Dark-first developer workbench palette with full light-mode toggle via `<meta name="color-scheme">` and CSS `light-dark()`, zero FOUC on reload, and cross-tab sync.
  - [src/components/FilterBar.astro](../../../src/components/FilterBar.astro) & [src/components/ResourceCard.astro](../../../src/components/ResourceCard.astro): Instant search (`/` shortcut, `Escape` to clear), Quick Prep Presets, domain tabs with real counts, Type/Difficulty/Pricing/Status selects, clickable `#topic` tags, bookmarks, and per-resource status selectors.
  - [src/scripts/directory.ts](../../../src/scripts/directory.ts): Lightweight TypeScript controller (2.41 KB gzipped) handling multi-facet filtering, URL query-param sync, `localStorage` persistence, and a native `<dialog>` Backup/Restore JSON modal.
  - [src/pages/resources/[slug].astro](../../../src/pages/resources/%5Bslug%5D.astro): Pre-rendered static detail & personal Markdown notes page for each resource.
- **Workflow & Deployment**:
  - [scripts/new-resource.mjs](../../../scripts/new-resource.mjs): Interactive CLI (`pnpm new:resource`) to scaffold new Markdown resource entries.
  - [.github/workflows/deploy.yml](../../../.github/workflows/deploy.yml): Automated GitHub Pages deployment workflow.
  - [README.md](../../../README.md): Local run, content authoring, GitHub Pages, and static hosting instructions.

---

## Verification Results

| Check | Command | Result |
| --- | --- | --- |
| TypeScript & Zod schema check | `pnpm build` (`astro check`) | **PASS** — 0 errors, 0 warnings, 0 hints across 12 files |
| Static production build | `pnpm build` (`astro build`) | **PASS** — 34 static pages built in 1.88s; client JS bundle is **2.41 KB gzipped** (`7.16 KB` raw) |
| GitHub Pages subpath build | `ASTRO_BASE=/learndir astro build` | **PASS** — Verified `/learndir/resources/...` and back-link paths in generated HTML |
| Dataset integrity | PowerShell URL uniqueness check | **PASS** — 33 resources, 33 unique URLs |

---

## Next Steps to Run Locally

```powershell
pnpm dev
```

Then open `http://localhost:4321` to browse, filter, bookmark, and inspect notes.

---

## Published Repository

- **GitHub Repository**: `https://github.com/aserron/learn-training-guide` (Private)
- **Branch**: `main` tracking `origin/main` (`b4f1768`, 52 tracked files)
- **Note on GitHub Pages**: GitHub Pages on a private repository requires GitHub Pro/Team/Enterprise; if on a Free plan, you can deploy `dist/` directly to your own hosting or make the repo public later to use GitHub Pages.
