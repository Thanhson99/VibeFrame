import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import type { RenderInput } from "../domain/RenderInput.js";

const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), "../../../..");

interface RenderInputOverrides {
  readonly version?: RenderInput["version"];
  readonly renderJobId?: string;
  readonly template?: Partial<RenderInput["template"]>;
  readonly output?: Partial<RenderInput["output"]>;
  readonly assets?: Partial<RenderInput["assets"]>;
  readonly slots?: Partial<RenderInput["slots"]>;
}

export function createRenderInput(overrides: RenderInputOverrides = {}): RenderInput {
  const base: RenderInput = {
    version: "1.0",
    renderJobId: "test-render-job",
    template: {
      id: "ocean-reveal",
      version: "1.0.0"
    },
    output: {
      width: 320,
      height: 568,
      fps: 30,
      durationMs: 3000,
      format: "mp4"
    },
    assets: {
      backgroundVideoPath: resolve(repoRoot, "templates/ocean-reveal/assets/background.mp4")
    },
    slots: {
      mainImage: {
        type: "image",
        path: resolve(repoRoot, "templates/ocean-reveal/fixtures/main-image.png"),
        settings: {
          fit: "cover",
          position: "center",
          zoomFrom: 1,
          zoomTo: 1.08,
          fadeInMs: 300,
          fadeOutMs: 300
        }
      },
      title: {
        type: "text",
        value: "Test",
        path: resolve(repoRoot, "templates/ocean-reveal/fixtures/title.png")
      },
      audio: {
        type: "audio",
        path: resolve(repoRoot, "templates/ocean-reveal/fixtures/audio.wav"),
        settings: {
          startMs: 0,
          volume: 0.8,
          fadeInMs: 100,
          fadeOutMs: 300,
          normalize: false
        }
      }
    }
  };

  return {
    ...base,
    ...overrides,
    template: {
      ...base.template,
      ...overrides.template
    },
    output: {
      ...base.output,
      ...overrides.output
    },
    assets: {
      ...base.assets,
      ...overrides.assets
    },
    slots: mergeSlots(base.slots, overrides.slots)
  };
}

function mergeSlots(base: RenderInput["slots"], overrides: Partial<RenderInput["slots"]> | undefined): RenderInput["slots"] {
  if (!overrides) {
    return base;
  }

  if ("audio" in overrides) {
    return {
      mainImage: overrides.mainImage ?? base.mainImage,
      title: overrides.title ?? base.title,
      audio: overrides.audio
    };
  }

  return {
    mainImage: overrides.mainImage ?? base.mainImage,
    title: overrides.title ?? base.title,
    audio: base.audio
  };
}
