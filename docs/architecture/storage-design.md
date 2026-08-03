# Storage Design

FrameFlow stores metadata in PostgreSQL and binary media in S3-compatible object storage.

User uploads use a presigned flow:

1. The frontend requests a presigned upload target.
2. The API validates intended type and size.
3. The frontend uploads directly to MinIO or S3.
4. The frontend calls the upload completion endpoint.
5. The API verifies the object and creates a `media_assets` record.

Storage paths are generated server-side. Original filenames are stored only as metadata and are never used as object paths.

Local development uses MinIO. Production can use any S3-compatible backend that supports presigned URLs.
