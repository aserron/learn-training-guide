---
title: "Terraform Docs"
url: "https://developer.hashicorp.com/terraform/docs"
summary: "Official HashiCorp documentation for Infrastructure as Code covering HCL syntax, state management, modules, and workflows."
domain: "devops-cloud-security"
resourceType: "guide-reference"
difficulty: "intermediate"
pricing: "free"
topics: ["terraform","iac","devops","cloud"]
languages: ["HCL"]
bestFor: ["ops-debugging","deep-study"]
featured: false
lastVerified: "2026-12-10"
---

## Why It's Useful

Definitive guide to declarative infrastructure provisioning, remote state locking, drift detection, and reusable module design.

## Best Starting Points

- **Language -> State & Modules**: Remote backends, state locking, `for_each`, and module composition.
- **CLI Commands**: `plan`, `apply`, `import`, `state mv`, and workspace workflows.

## Personal Notes

- Always configure remote state with locking (S3 + DynamoDB/native lockfile or Terraform Cloud) before collaborating.
