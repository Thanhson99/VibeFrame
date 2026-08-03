# FrameFlow

FrameFlow is a production-oriented monorepo for a template-driven video creation platform. The MVP lets users choose the `Ocean Reveal` template, provide media and text inputs, preview a project, submit a render job, track progress, and download an MP4 output.

## Architecture

```mermaid
flowchart LR
  User[User] --> Web[Next.js Web]
  Web --> API[Laravel REST API]
  API --> DB[(PostgreSQL)]
  API --> Redis[(Redis Queue)]
  API --> S3[(MinIO / S3)]
  Worker[Render Worker] --> Redis
  Worker --> S3
  Worker --> API
  Nginx[Nginx] --> Web
  Nginx --> API
```

## Technology Stack

- API: Laravel, PostgreSQL, Redis, Sanctum, Horizon, PHPUnit or Pest, PHPStan, Pint.
- Web: Next.js App Router, React, TypeScript strict mode, Tailwind CSS, shadcn/ui, TanStack Query, React Hook Form, Zod, Vitest.
- Render worker: Node.js LTS, TypeScript strict mode, FFmpeg, BullMQ, Zod, Vitest, structured logging.
- Infrastructure: Docker Compose, PostgreSQL, Redis, MinIO, Nginx.

## Repository Structure

```text
apps/
  api/
  web/
services/
  render-worker/
packages/
  contracts/
  template-schema/
  ui/
  eslint-config/
templates/
  ocean-reveal/
infrastructure/
  docker/
  compose.yaml
  compose.production.yaml
docs/
scripts/
storage/
```

## Local Setup

```bash
make setup
make up
```

The Step 1 scaffold starts PostgreSQL, Redis, MinIO, and a lightweight Nginx health page. Laravel, Next.js, and the render worker are initialized in later steps.

Useful local URLs:

- Nginx health page: http://localhost:8080
- MinIO API: http://localhost:9000
- MinIO console: http://localhost:9001

Local MinIO credentials are defined in `.env.example` and are only for development.

## Environment

Copy `.env.example` to `.env` before running the stack. Do not commit real secrets. Required configuration covers application URLs, PostgreSQL, Redis, S3-compatible object storage, render queue settings, upload limits, and FFmpeg paths.

## Common Commands

```bash
make setup
make up
make down
make logs
make test
make lint
make format
make migrate
make seed
make render-example
make web-dev
make test-web
make build-web
```

## Testing

The web app now includes TypeScript, ESLint, Vitest, production build, and a Playwright smoke test. The Laravel API implementation is not present in this repository yet, so full browser integration requires a compatible API running at `NEXT_PUBLIC_API_URL`.

## MVP Scope

- One template: `Ocean Reveal`.
- 9:16 MP4 output at 1080x1920, 30 FPS, H.264 video, AAC audio.
- Presigned uploads through S3-compatible object storage.
- Render jobs processed outside Laravel HTTP requests.

## Roadmap

1. Laravel API domain model, auth, migrations, and policies.
2. Shared contracts and template schema.
3. Render worker queue consumer and FFmpeg adapter.
4. Render workflow APIs and state transitions.
5. Next.js editor and render tracking UI.
6. CI, integration render tests, and production deployment hardening.

## Security Notes

- Never store user uploads by original filename.
- Never accept arbitrary local paths or raw FFmpeg arguments from clients.
- Validate payloads at API and worker boundaries.
- Keep presigned URLs short-lived and out of logs.
- Enforce ownership checks on every user-owned resource.

## License

MIT.
