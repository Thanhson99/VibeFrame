# Troubleshooting

## Docker Ports

The local stack uses these default ports:

- Nginx: `8080`
- PostgreSQL: `5432`
- Redis: `6379`
- MinIO API: `9000`
- MinIO console: `9001`

If a port is already in use, stop the conflicting process or adjust `infrastructure/compose.yaml`.

## MinIO Login

Use the local-only credentials from `.env.example` unless you changed `.env`.

## Clean Restart

```bash
make down
make up
```

Removing Docker volumes deletes local database and object storage data.

## Web API Connection

If the web app redirects to `/login` or shows a network error on dashboard pages, verify `NEXT_PUBLIC_API_URL` points to a running Laravel API and that cookie/Sanctum settings allow the web origin.

The frontend does not include production mock data. Missing endpoints appear as integration errors so API contract gaps remain visible.
