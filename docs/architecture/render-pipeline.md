# Render Pipeline

The current render-worker MVP is a local vertical slice. Laravel Queue integration is intentionally not part of this phase.

1. The CLI reads `services/render-worker/examples/ocean-reveal.example.json`.
2. Zod validates render contract version `1.0`.
3. The worker creates a per-job temporary workspace.
4. `ffprobe` validates the background video, required image, and optional audio.
5. The FFmpeg command builder creates a filter graph and argument array.
6. The FFmpeg process runner calls `spawn` with arguments, not a shell command string.
7. The worker writes `storage/outputs/ocean-reveal-example.mp4`.
8. The temporary workspace is cleaned up in `finally`.

## Input Contract

The `1.0` payload contains `renderJobId`, template ID and version, output settings, `mainImage`, optional `title`, and optional `audio`.

Output settings include width, height, FPS, duration, and format. Image settings control `cover` or `contain`, center position, zoom range, and fade durations. Audio settings control trim start, volume, fades, and optional loudness normalization.

## Filter Graph

The graph uses three conceptual pipelines:

- Background: scale to fill the output, center crop, trim to duration.
- Image: convert the still image to a timed video stream, apply cover or contain behavior, fade, and slow zoom.
- Title: overlay an optional raster title asset and fade it in after the image.
- Audio: trim from `startMs`, constrain to output duration, apply volume, optional `loudnorm`, and fades.

`cover` fills the frame without distortion and crops the center. `contain` keeps the full image visible and builds a blurred background from the same image.

## Debugging

Run:

```bash
npm run render:example
ffprobe storage/outputs/ocean-reveal-example.mp4
```

FFmpeg progress is emitted as structured JSON logs with `renderJobId`.

## Current Limits

- No queue consumer or Laravel callback yet.
- No object storage download/upload yet.
- No remote media URLs.
- No Remotion implementation.
- No dynamic text rasterization inside the worker. The current FFmpeg build lacks `drawtext`, so title display uses an optional raster title image path.
- Timeline JSON documents template intent, while the MVP renders a fixed vertical slice.
