# LearnDir

Personal fullstack engineering learning directory built with **Astro** and **Markdown Content Collections**.

Browse, search, and filter curated platforms for coding assessments (HackerRank, HackerEarth, Codility, CodeSignal), frontend machine coding, SQL/database drills, system design, and DevOps/security labs, with dedicated Markdown pages for personal study notes.

## Local Development

```powershell
pnpm install
pnpm dev
```

Open `http://localhost:4321`.

### Validate & Build Static Site

```powershell
pnpm validate:resources # Checks unique canonical URLs, schema enums, summary limits, and Markdown sections
pnpm check              # Runs resource validation + astro check (TypeScript & Zod frontmatter schema)
pnpm build              # Runs pnpm check + builds static HTML/CSS/JS into dist/
pnpm preview            # Serves the built dist/ folder locally
```

## Adding or Editing Resources

Every resource is a Markdown file in `src/content/resources/<slug>.md`:
- **Frontmatter** holds structured, schema-validated metadata (`title`, `url`, `summary`, `domain`, `resourceType`, `difficulty`, `pricing`, `topics`, `languages`, `bestFor`, `featured`, `lastVerified`).
- **Markdown body** holds your personal notes, starting tracks, and reminders, rendered at `/resources/<slug>/`.
- **URL identity**: Each resource is uniquely identified by its canonical URL (`scripts/validate-resources.mjs`). Distinct page links on the same domain are allowed as separate entries.

To scaffold a new resource interactively:

```powershell
pnpm new:resource
```

## Scripts & Ingested Data

- `scripts/new-resource.mjs` (`pnpm new:resource`): Interactive CLI to scaffold a new resource Markdown file.
- `scripts/ingest-resources.mjs` (`pnpm ingest:resources <file.json> [--dry-run]`): Batch-ingests enriched JSON resource entries into `src/content/resources/*.md`, skipping canonical URL duplicates while allowing distinct page links on the same host.
- `scripts/validate-resources.mjs` (`pnpm validate:resources`): Validates all resources in `src/content/resources/` for canonical URL uniqueness, allowed taxonomy enums, summary length bounds, and required Markdown headings. Automatically executed as part of `pnpm check` and `pnpm build`.
- `data/`: Stores structured copies of ingested external sources (such as exported sheets or curated lists) alongside provenance metadata. See [data/README.md](./data/README.md).

## Deployment

`pnpm build` produces a 100% static `dist/` folder with zero server runtime required.

### Option 1: GitHub Pages (`https://aserron.github.io/learn-training-guide/`)
1. Push this repo to `github.com/aserron/learn-training-guide` (`main` branch).
2. Go to **Settings > Pages** and set **Source** to **GitHub Actions** (note: GitHub Pages on a private repository requires GitHub Pro/Team/Enterprise).
3. The included `.github/workflows/deploy.yml` builds and publishes automatically on every push to `main`.

### Option 2: Custom Domain or Own Hosting
- Run `pnpm build` (defaults to `ASTRO_BASE=/`) and upload `dist/` to your hosting's `public_html` or subdomain root (no Node.js or PHP runtime needed).
- Or point a `CNAME` record from your DNS to `aserron.github.io` and update `ASTRO_SITE` / `ASTRO_BASE` in `.github/workflows/deploy.yml`.

## Documentation

- [Plan & Walkthrough Archive](./docs/plan-walkthroughs/README.md): Dated pairs of notable implementation plans and verification walkthroughs (`docs/plan-walkthroughs/YYYY-MM-DD-<topic-slug>/`).
