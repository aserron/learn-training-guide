# Walkthrough: Batch Resource Ingestion & Enrichment (Issue #1)

**Date:** 2026-12-10  
**Tracking Issue:** [aserron/learn-training-guide#1](https://github.com/aserron/learn-training-guide/issues/1)

---

## What Was Delivered

1. **URL-Based Resource Validation (`scripts/validate-resources.mjs`)**
   - Enforces canonical URL uniqueness across `src/content/resources/*.md` while preserving distinct page paths on the same host.
   - Checks required frontmatter keys, allowed taxonomy enums, `summary` bounds (10–240 chars), `YYYY-MM-DD` verification dates, and required Markdown headings (`Why It's Useful`, `Best Starting Points`, `Personal Notes`).
   - Integrated into `package.json` (`pnpm validate:resources`, `pnpm check`, `pnpm build`) and documented in [README.md](../../../README.md).
2. **Ingested Data Archive (`data/`)**
   - Added [data/README.md](../../../data/README.md) and [data/sources/recursos-fullstack-108.json](../../../data/sources/recursos-fullstack-108.json) containing all 108 rows parsed from *Recursos de Aprendizaje Desarrollo Full-Stack (108) - Sheet1.pdf*.
3. **Reusable Batch Ingestion Script (`scripts/ingest-resources.mjs`)**
   - Supports `--dry-run`, canonical URL duplicate skipping, automatic slug collision disambiguation, and consistent Markdown formatting.
   - Wired to `pnpm ingest:resources <file.json> [--dry-run]`.
4. **Dataset Enrichment (+97 New Resources -> 130 Total)**
   - **11** exact canonical URL duplicates skipped (`roadmap.sh`, `Use The Index, Luke`, `SQLBolt`, `OverTheWire`, `Refactoring.Guru`, `Patterns.dev`, `System Design Primer`, `ByteByteGo`, `High Scalability`, `Web Security Academy`, `Codewars`).
   - **7** distinct page links on existing hosts preserved as individual entries (`full-stack-open-portal`, `web-dev-home`, `frontend-mentor-home`, `playwright-intro`, `neetcode-home`, `leetcode-home`, `exercism-home`).
   - **97** new enriched `.md` files generated in [src/content/resources](../../../src/content/resources).

---

## Verification Evidence

- **`pnpm run build`** (`node scripts/validate-resources.mjs && astro check && astro build`): **PASS**
  - `Validated 130 resources (130 unique canonical URLs).`
  - Domain breakdown:
    - `algorithms-assessments`: 13
    - `architecture-craft`: 22
    - `backend-databases`: 44
    - `devops-cloud-security`: 21
    - `frontend`: 22
    - `system-design`: 8
  - `astro check`: `0 errors, 0 warnings, 0 hints` across 14 files.
  - `astro build`: `131 page(s) built in 3.93s` (`dist/_astro/index...js 7.16 kB | gzip: 2.41 kB`).
- **Ingestion Idempotency (`pnpm ingest:resources ... --dry-run`)**: **PASS**
  - `created=0, skippedDuplicates=97, invalid=0, inputTotal=97`.
