import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";
import type { RenderInput } from "../domain/RenderInput.js";
import { RenderVideo } from "../application/RenderVideo.js";
import { FfmpegRenderEngine } from "../engines/FfmpegRenderEngine.js";
import { JsonConsoleLogger } from "../logging/Logger.js";
import { parseRenderInput } from "../validators/RenderInputSchema.js";

const currentDir = dirname(fileURLToPath(import.meta.url));
const repoRoot = resolve(currentDir, "../../../..");
const payloadPath = resolve(repoRoot, "services/render-worker/examples/ocean-reveal.example.json");
const outputPath = resolve(repoRoot, "storage/outputs/ocean-reveal-example.mp4");

const logger = new JsonConsoleLogger();
const startedAt = performance.now();
const payload = JSON.parse(await readFile(payloadPath, "utf8")) as unknown;
const input = resolveMediaPaths(parseRenderInput(payload), repoRoot);
const result = await new RenderVideo(new FfmpegRenderEngine(logger), logger).execute(input, outputPath);

console.log(JSON.stringify({
  outputPath: result.outputPath,
  durationMs: result.durationMs,
  width: result.width,
  height: result.height,
  sizeBytes: result.sizeBytes,
  elapsedMs: Math.round(performance.now() - startedAt)
}, null, 2));

function resolveMediaPaths(input: RenderInput, root: string): RenderInput {
  return {
    ...input,
    assets: {
      backgroundVideoPath: resolve(root, input.assets.backgroundVideoPath)
    },
    slots: {
      ...input.slots,
      mainImage: {
        ...input.slots.mainImage,
        path: resolve(root, input.slots.mainImage.path)
      },
      title: input.slots.title?.path
        ? {
            ...input.slots.title,
            path: resolve(root, input.slots.title.path)
          }
        : input.slots.title,
      audio: input.slots.audio
        ? {
            ...input.slots.audio,
            path: resolve(root, input.slots.audio.path)
          }
        : undefined
    }
  };
}
