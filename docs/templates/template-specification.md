# Template Specification

Each template is a standalone package under `templates/<template-id>`.

Required files:

- `manifest.json`
- `timeline.json`
- `README.md`
- `assets/`

The manifest declares schema version, template ID, name, description, template version, render engine, output settings, input slots, and validation constraints.

Supported MVP slot types:

- `image`
- `video`
- `audio`
- `text`

Supported MVP timeline tracks:

- `image`
- `video`
- `audio`
- `text`
- `overlay`

Supported MVP effects:

- `fade-in`
- `fade-out`
- `zoom`
- `crop`
- `volume`
- `audio-fade-in`
- `audio-fade-out`

## Render Worker MVP Contract

The render-worker MVP accepts contract version `1.0`.

Required fields:

- `renderJobId`
- `template.id`
- `template.version`
- `output.width`
- `output.height`
- `output.fps`
- `output.durationMs`
- `output.format`
- `assets.backgroundVideoPath`
- `slots.mainImage`

Optional fields:

- `slots.title`
- `slots.audio`

Image settings:

- `fit`: `cover` or `contain`
- `position`: `center`
- `zoomFrom`
- `zoomTo`
- `fadeInMs`
- `fadeOutMs`

Audio settings:

- `startMs`
- `volume`: `0` to `2`
- `fadeInMs`
- `fadeOutMs`
- `normalize`

The worker validates the payload with Zod before probing media or spawning FFmpeg.

For the render-worker MVP, `slots.title.value` carries the requested title and `slots.title.path` can point to a pre-rendered raster title overlay. This avoids relying on FFmpeg builds with `drawtext`.
