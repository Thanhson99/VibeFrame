# ADR-001: Monorepo

## Status

Accepted.

## Context

FrameFlow needs a Laravel API, Next.js frontend, Node.js render worker, shared contracts, and independently versioned templates.

## Decision

Use a monorepo with clear application and package boundaries.

## Consequences

Local development and contract changes stay coordinated. Boundaries must be enforced by dependency direction: shared packages cannot depend on apps or services.
