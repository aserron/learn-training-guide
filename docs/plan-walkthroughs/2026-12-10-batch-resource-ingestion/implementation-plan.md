# Implementation Plan: Batch Resource Ingestion & Enrichment (Issue #1)

**Tracking Issue:** [aserron/learn-training-guide#1](https://github.com/aserron/learn-training-guide/issues/1)  
**Target Directory:** [src/content/resources](../../../src/content/resources)  
**Schema Source of Truth:** [src/content.config.ts](../../../src/content.config.ts) & [src/lib/taxonomy.ts](../../../src/lib/taxonomy.ts)

---

## Goal

Ingest a 108-row Google Sheet export (*Recursos de Aprendizaje Desarrollo Full-Stack*) into LearnDir's Astro Content Collection (`src/content/resources/*.md`), adapting incoming rows to the strict Zod schema, deduplicating strictly by canonical full URL (allowing distinct page links on the same host as individual entries), enriching all missing metadata and study notes, and adding reusable ingestion/validation scripts plus a `data/` archive folder.

---

## Decisions Applied

1. **URL as Primary Identifier**: Canonicalize full URLs (ignore scheme, lowercase host, strip `www.`, strip trailing slashes, drop UTM/tracking params) while keeping the full pathname so distinct page links on the same domain remain individual entries.
2. **Reusable Scripts**: Add both `scripts/validate-resources.mjs` (integrated into `pnpm check` and `pnpm build`) and `scripts/ingest-resources.mjs` (`pnpm ingest:resources <file.json> [--dry-run]`), documented in `README.md`.
3. **Data Folder**: Create `data/` with `data/README.md` and `data/sources/recursos-fullstack-108.json` to preserve structured ingested sources alongside provenance metadata.
4. **Atomic Commits**: Commit at each notable milestone (validation script, data folder & source snapshot, ingestion script, 97 enriched resources, and docs archive).

---

## Subtasks

1. Create `scripts/validate-resources.mjs`, integrate into `package.json` (`validate:resources`, `check`, `build`), document in `README.md`, and commit.
2. Create `data/README.md` and `data/sources/recursos-fullstack-108.json` (108 parsed rows), verify URL deduplication against the existing 33 resources, and commit.
3. Create `scripts/ingest-resources.mjs`, wire `ingest:resources` in `package.json`, document in `README.md`, and commit.
4. Enrich all 97 non-duplicate entries with full Zod frontmatter and structured Markdown notes, ingest via `pnpm ingest:resources`, verify `pnpm build` and idempotency, and commit (`closes #1`).
5. Archive plan & walkthrough pair in `docs/plan-walkthroughs/2026-12-10-batch-resource-ingestion/`, push to `origin/main`, and comment on Issue #1.
