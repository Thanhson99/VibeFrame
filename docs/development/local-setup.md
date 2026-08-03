# Local Setup

Requirements:

- macOS with Docker Desktop.
- Make.
- Node.js LTS for web and worker steps.
- PHP and Composer for the Laravel API step.
- FFmpeg for local render-worker development.

Initial setup:

```bash
make setup
make up
```

Step 1 starts PostgreSQL, Redis, MinIO, and Nginx. Application-specific install commands are added when each application is initialized.

Web app:

```bash
npm install
make web-dev
```

Required public web variables:

```bash
NEXT_PUBLIC_APP_NAME=FrameFlow
NEXT_PUBLIC_API_URL=http://localhost:8080
NEXT_PUBLIC_MAX_IMAGE_SIZE_MB=25
NEXT_PUBLIC_MAX_AUDIO_SIZE_MB=100
NEXT_PUBLIC_MAX_VIDEO_SIZE_MB=500
```

`apps/web` expects the Laravel API endpoints documented in `apps/web/README.md`. At the time this frontend phase was added, `apps/api` did not contain a Laravel implementation in this repository.
