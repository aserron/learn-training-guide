---
title: "PostgreSQL Official Docs"
url: "https://www.postgresql.org/docs/"
summary: "Authoritative PostgreSQL manual covering MVCC, query planner, EXPLAIN ANALYZE, indexing strategies, and SQL conformance."
domain: "backend-databases"
resourceType: "guide-reference"
difficulty: "advanced"
pricing: "free"
topics: ["postgresql","sql","mvcc","query-planner","indexing"]
languages: ["SQL"]
bestFor: ["sql-db-drills","deep-study"]
featured: true
lastVerified: "2026-12-10"
---

## Why It's Useful

The definitive reference for understanding transaction isolation levels, locks, vacuuming, partitioning, and `EXPLAIN (ANALYZE, BUFFERS)`.

## Best Starting Points

- **Concurrency Control (Chapter 13)**: MVCC, isolation levels, and explicit locking.
- **Performance Tips (Chapter 14)**: Reading `EXPLAIN` plans and planner statistics.
- **Indexes (Chapter 11)**: B-Tree, GIN, GiST, BRIN, and partial/expression indexes.

## Personal Notes

- Read Chapter 13 (Concurrency Control) whenever debugging deadlocks or race conditions.
