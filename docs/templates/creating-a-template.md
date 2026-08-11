# Creating A Template

Create a directory under `templates/` using a stable kebab-case template ID.

```text
templates/ocean-reveal/
  manifest.json
  timeline.json
  thumbnail.webp
  preview.mp4
  assets/
  README.md
```

Do not commit large video or audio files. Use small fixtures for tests and document where production assets should be placed.

Templates must not rely on hardcoded worker logic. The worker loads the manifest and timeline, then selects a render engine based on the manifest.
