# System Overview

FrameFlow is a template-driven video creation platform. Users create projects from templates, upload media through object storage, submit render jobs, and download completed MP4 outputs.

The initial deployment contains a web application, Laravel API, render worker, PostgreSQL, Redis, MinIO, and Nginx. The codebase is a monorepo to keep contracts, templates, and local development aligned while preserving boundaries that can be split later.

```mermaid
flowchart TD
  Web[Next.js Web] --> API[Laravel API]
  API --> Postgres[(PostgreSQL)]
  API --> Redis[(Redis)]
  API --> ObjectStorage[(MinIO / S3)]
  Worker[Render Worker] --> Redis
  Worker --> ObjectStorage
  Worker --> API
```

Core boundaries:

- `apps/api`: user identity, authorization, project state, upload completion, and render job orchestration.
- `apps/web`: user-facing editor and dashboard.
- `services/render-worker`: queue consumption, template loading, FFmpeg execution, output upload, and callbacks.
- `packages/contracts`: versioned shared API and render payload contracts.
- `packages/template-schema`: JSON Schema and TypeScript types for template manifests and timelines.
- `templates`: independently versioned template packages.
