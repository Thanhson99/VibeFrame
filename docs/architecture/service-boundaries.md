# Service Boundaries

FrameFlow starts with three runtime application boundaries: web, API, and render worker.

The API owns business records, authorization, render state transitions, and upload completion. It does not render video inside HTTP requests.

The render worker owns media probing, FFmpeg command construction, output generation, cleanup, and callback publication. It validates payloads independently because queue messages are an external boundary.

The web app owns presentation and editor state only. Persistent project state is saved through the API.

Shared packages are limited to stable contracts and template schemas. They must not import application code from `apps/*` or `services/*`.
