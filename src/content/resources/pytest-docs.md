---
title: "Pytest Docs"
url: "https://docs.pytest.org/"
summary: "Official documentation for Python pytest covering fixtures, parametrization, monkeypatching, markers, and plugin architecture."
domain: "architecture-craft"
resourceType: "guide-reference"
difficulty: "all-levels"
pricing: "free"
topics: ["pytest","python","unit-testing","fixtures"]
languages: ["Python"]
bestFor: ["daily-sharpening","deep-study"]
featured: false
lastVerified: "2026-12-10"
---

## Why It's Useful

Shows how to write concise, composable Python test suites using dependency-injected fixtures and `@pytest.mark.parametrize`.

## Best Starting Points

- **How to Use Fixtures**: Scopes (`function`, `module`, `session`), `yield` teardown, and `conftest.py`.
- **Parametrizing Tests & Monkeypatch**: Covering edge cases cleanly without duplicated test functions.

## Personal Notes

- Use `tmp_path` and `monkeypatch` built-in fixtures instead of manual temp folders or global patches.
