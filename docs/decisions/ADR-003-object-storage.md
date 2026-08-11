# ADR-003: Object Storage

## Status

Accepted.

## Context

FrameFlow stores user media, template assets, and rendered outputs. Large uploads should not pass through Laravel unless required.

## Decision

Use S3-compatible object storage with MinIO for local development.

## Consequences

The API issues short-lived presigned upload URLs and verifies completed objects. Production can move to managed S3-compatible storage without changing domain workflows.
