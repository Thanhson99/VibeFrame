import { mkdir, stat, unlink } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { RenderVideo } from "../../application/RenderVideo.js";
import { FfmpegRenderEngine } from "../../engines/FfmpegRenderEngine.js";
import { FfprobeService } from "../../infrastructure/ffmpeg/FfprobeService.js";
import type { Logger } from "../../logging/Logger.js";
import { createRenderInput } from "../fixtures.js";

const silentLogger: Logger = {
  info: () => undefined,
  error: () => undefined
};

const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), "../../../../..");

async function renderTo(path: string, withAudio: boolean): Promise<void> {
  await mkdir(dirname(path), { recursive: true });
  await unlink(path).catch(() => undefined);
  const input = withAudio
    ? createRenderInput({ renderJobId: "integration-with-audio" })
    : createRenderInput({ renderJobId: "integration-no-audio", slots: { audio: undefined } });
  await new RenderVideo(new FfmpegRenderEngine(silentLogger), silentLogger).execute(input, path);
}

describe("RenderVideo integration", () => {
  it("renders low-resolution MP4 with image and audio", async () => {
    const outputPath = resolve(repoRoot, "storage/outputs/integration-with-audio.mp4");
    await renderTo(outputPath, true);
    const file = await stat(outputPath);
    const probeService = new FfprobeService();
    const probe = await probeService.probeVideo(outputPath);
    expect(file.size).toBeGreaterThan(0);
    expect(probe.width).toBe(320);
    expect(probe.height).toBe(568);
    expect(Math.abs(probe.durationMs - 3000)).toBeLessThan(400);
    await expect(probeService.hasAudioStream(outputPath)).resolves.toBe(true);
  });

  it("renders low-resolution MP4 with image and no audio", async () => {
    const outputPath = resolve(repoRoot, "storage/outputs/integration-no-audio.mp4");
    await renderTo(outputPath, false);
    const file = await stat(outputPath);
    const probe = await new FfprobeService().probeVideo(outputPath);
    expect(file.size).toBeGreaterThan(0);
    expect(probe.width).toBe(320);
    expect(probe.height).toBe(568);
    expect(Math.abs(probe.durationMs - 3000)).toBeLessThan(400);
    await expect(new FfprobeService().hasAudioStream(outputPath)).resolves.toBe(false);
  });
});
