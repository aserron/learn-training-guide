---
title: "Conventional Commits"
url: "https://www.conventionalcommits.org/"
summary: "Lightweight specification for structured Git commit messages (`feat`, `fix`, `BREAKING CHANGE`) enabling automated changelogs."
domain: "architecture-craft"
resourceType: "guide-reference"
difficulty: "beginner"
pricing: "free"
topics: ["git","versioning","ci-cd","changelogs","standards"]
languages: []
bestFor: ["daily-sharpening"]
featured: false
lastVerified: "2026-12-10"
---

## Why It's Useful

Standardizes commit history so both humans and release tools can infer semantic version bumps and generate clean release notes.

## Best Starting Points

- **Specification v1.0.0**: Exact format for `type(scope)!: description`, body, and footers.
- **FAQ**: Mapping `fix` -> PATCH, `feat` -> MINOR, and `BREAKING CHANGE` -> MAJOR.

## Personal Notes

- Pairs naturally with Semantic Versioning and automated release tooling like Changesets or release-please.
