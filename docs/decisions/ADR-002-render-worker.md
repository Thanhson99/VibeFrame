# ADR-002: Render Worker

## Status

Accepted.

## Context

Video rendering is CPU-intensive, long-running, and failure-prone. Running it inside Laravel HTTP requests would create timeout and reliability issues.

## Decision

Use a dedicated Node.js/TypeScript render worker that consumes Redis queue jobs and invokes FFmpeg through a safe process API.

## Consequences

The API remains responsive and owns render state. The worker validates queue payloads independently and reports progress through callbacks or events.
