---
title: "Beej's Guide to Network Programming"
url: "https://beej.us/guide/bgnet/"
summary: "Classic free guide to TCP/IP sockets, IPv4/IPv6, `select`/`poll`, non-blocking I/O, and network byte order in C."
domain: "devops-cloud-security"
resourceType: "guide-reference"
difficulty: "intermediate"
pricing: "free"
topics: ["networking","sockets","tcp-ip","systems"]
languages: ["C"]
bestFor: ["deep-study","ops-debugging"]
featured: false
lastVerified: "2026-12-10"
---

## Why It's Useful

Explains how TCP/UDP sockets, partial reads/writes, `bind`/`listen`/`accept`, and I/O multiplexing actually work beneath HTTP servers.

## Best Starting Points

- **System Calls or Bust**: `getaddrinfo`, `socket`, `bind`, `listen`, `accept`, and `send`/`recv`.
- **Slightly Advanced Techniques**: Non-blocking sockets, `poll()`, and handling partial packets.

## Personal Notes

- Understanding partial `recv()` buffers explains why framing protocols exist in HTTP, WebSockets, and gRPC.
