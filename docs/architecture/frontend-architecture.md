# Frontend Architecture

The web MVP lives in `apps/web` and uses Next.js App Router with route groups for auth and dashboard areas.

Server state is loaded through TanStack Query. Query keys are centralized in `src/lib/query/keys.ts`, and mutation retries are disabled by default. Zustand is reserved for temporary editor UI state only.

The shared API client handles `NEXT_PUBLIC_API_URL`, cookie credentials, Laravel Sanctum CSRF bootstrap for mutations, JSON parsing, Laravel validation errors, and `ApiError` fields for `status`, `code`, `message`, and `validationErrors`.

The editor MVP provides image upload, optional audio upload, title editing, constrained image/audio/output settings, draft save, render submission, polling render status, video preview, and MP4 download.

Routes are split into `(auth)` and `(dashboard)` groups:

- `/login`
- `/dashboard`
- `/templates` and `/templates/[slug]`
- `/projects`, `/projects/[id]`, and `/projects/[id]/editor`
- `/renders` and `/renders/[id]`

The editor uses a four-panel MVP layout: asset upload, 9:16 preview, tabbed settings, and a fixed action bar. Image/audio/title/output values remain local until `Save draft` or `Render video`; this avoids write-heavy slider updates and keeps server state in TanStack Query instead of duplicating it in Zustand.

The frontend currently integrates the expected Laravel/Sanctum API contract. The repository does not contain a Laravel API implementation, so full browser verification requires a separate compatible backend at `NEXT_PUBLIC_API_URL`.
