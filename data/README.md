# Ingested Data Sources

This folder stores structured, Git-friendly snapshots of external datasets ingested into LearnDir (`src/content/resources/*.md`).

## Conventions

- Store normalized snapshots under `data/sources/` (prefer JSON or CSV over binary exports so diffs stay readable).
- Record provenance metadata (`sourceFile`, `ingestedAt`, `issue`, `rowCount`) alongside the raw fields.
- Deduplication during ingestion uses canonicalized full URLs (`scripts/validate-resources.mjs`), preserving distinct page paths on the same host as individual entries.

## Sources Index

| File | Description | Rows | Ingested | Tracking |
| :--- | :--- | :---: | :---: | :--- |
| [recursos-fullstack-108.json](./sources/recursos-fullstack-108.json) | Google Sheet export: *Recursos de Aprendizaje Desarrollo Full-Stack (108)* | 108 | 2026-12-10 | [Issue #1](https://github.com/aserron/learn-training-guide/issues/1) |
