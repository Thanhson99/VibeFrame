# FrameFlow Web

Next.js App Router frontend for the FrameFlow MVP.

## Routes

- `/login`
- `/dashboard`
- `/templates`
- `/templates/[slug]`
- `/projects`
- `/projects/[id]`
- `/projects/[id]/editor`
- `/renders`
- `/renders/[id]`

## API

The frontend uses `NEXT_PUBLIC_API_URL` and sends cookies with every request. Mutations request `/sanctum/csrf-cookie` before Laravel-style endpoints.

Integrated endpoints include auth, templates, projects, media upload, and renders under `/api/v1`.

The current repository does not include a Laravel API implementation, so browser verification depends on that backend being added or run separately.

Expected endpoints:

- `GET /api/v1/user`, `POST /login`, `POST /logout`, `GET /sanctum/csrf-cookie`
- `GET /api/v1/templates`, `GET /api/v1/templates/{slug}`
- `GET /api/v1/projects`, `POST /api/v1/projects`, `GET/PATCH/DELETE /api/v1/projects/{id}`
- `POST /api/v1/media`, `PUT /api/v1/projects/{id}/media`
- `GET /api/v1/renders`, `POST /api/v1/renders`, `GET /api/v1/renders/{id}`, `POST /api/v1/renders/{id}/cancel`, `POST /api/v1/renders/{id}/retry`

Upload flow validates empty files, MIME type, file size, and image decode failure before calling `POST /api/v1/media`. Successful media uploads are assigned to the project slot with `PUT /api/v1/projects/{id}/media`.

Editor settings are local draft state until `Save draft` or `Render video`. Render submission saves pending title/settings, creates a render, then redirects to `/renders/[id]`, where non-terminal jobs poll every two seconds.

## Commands

```bash
npm run dev
npm run typecheck
npm run lint
npm run test
npm run build
npm run test:e2e
```
