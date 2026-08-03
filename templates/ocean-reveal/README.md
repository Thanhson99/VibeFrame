# Ocean Reveal

`Ocean Reveal` is the MVP FrameFlow template. It combines a looping background video, one required image, an optional title, and optional audio into a vertical MP4.

## Input Contract

Required slot:

- `main-image`: JPEG, PNG, or WebP.

Optional slots:

- `title`: text up to 120 characters.
- `audio`: MP3, WAV, M4A, or AAC.

The render payload version is `1.0`. The example payload is in `services/render-worker/examples/ocean-reveal.example.json`.

The local FFmpeg build used for this MVP does not include `drawtext` or an SVG decoder. The worker therefore supports title overlay through an optional raster `title.path` image. A later API phase can generate this title image from user text before dispatching the render job.

## Render Flow

1. Validate payload with Zod.
2. Create a temporary workspace.
3. Probe background, image, and optional audio with `ffprobe`.
4. Build a deterministic FFmpeg filter graph.
5. Render MP4 with H.264 video and optional AAC audio.
6. Write the output to `storage/outputs/ocean-reveal-example.mp4`.
7. Cleanup the temporary workspace in `finally`.

## Filter Graph

The background video is scaled and center-cropped to the target output. The user image becomes a video stream at the requested FPS and duration.

`cover` scales the image to fill the frame and crops the center. `contain` keeps the entire image visible and places it over a blurred background derived from the same image.

The image supports fade in, fade out, and slow zoom. A raster title overlay fades in after the image. Audio supports trim, volume, optional loudness normalization, fade in, and fade out.

## Replacing The Background

The committed background fixture is intentionally small. Replace `assets/background.mp4` with a production ocean wave clip using the same relative path, or update `manifest.json` and the render payload together.

Do not commit large production video or audio files. Store production media in object storage or a release artifact pipeline.

## Running The Example

From the repository root:

```bash
npm run render:example
```

The output is written to:

```text
storage/outputs/ocean-reveal-example.mp4
```

## Debugging FFmpeg

Run the render command and inspect structured logs. The worker logs `renderJobId` and FFmpeg progress. To inspect output streams:

```bash
ffprobe storage/outputs/ocean-reveal-example.mp4
```

## Current Limits

- No Laravel Queue integration in this phase.
- No remote downloads.
- No Remotion engine implementation.
- Dynamic text rasterization is not implemented in the worker; title text needs a generated raster overlay path.
- Timeline JSON documents the template intent; the MVP command builder renders the fixed vertical slice.
