import { stat } from "node:fs/promises";
import type { RenderInput } from "../domain/RenderInput.js";
import type { RenderResult } from "../domain/RenderResult.js";
import type { Logger } from "../logging/Logger.js";
import type { RenderEngine } from "./RenderEngine.js";
import { FfmpegCommandBuilder } from "../infrastructure/ffmpeg/FfmpegCommandBuilder.js";
import { FfmpegProcess } from "../infrastructure/ffmpeg/FfmpegProcess.js";
import { FfprobeService } from "../infrastructure/ffmpeg/FfprobeService.js";

export class FfmpegRenderEngine implements RenderEngine {
  private readonly builder: FfmpegCommandBuilder;
  private readonly process: FfmpegProcess;
  private readonly probe: FfprobeService;

  public constructor(logger?: Logger) {
    this.builder = new FfmpegCommandBuilder();
    this.process = new FfmpegProcess(process.env.FFMPEG_PATH ?? "ffmpeg", logger);
    this.probe = new FfprobeService(process.env.FFPROBE_PATH ?? "ffprobe");
  }

  public async render(input: RenderInput, outputPath: string): Promise<RenderResult> {
    const start = performance.now();
    await this.probe.probeVideo(input.assets.backgroundVideoPath);
    await this.probe.probeImage(input.slots.mainImage.path);
    if (input.slots.audio) {
      await this.probe.probeAudio(input.slots.audio.path);
    }

    const command = this.builder.build({ input, outputPath });
    await this.process.run(command.args, input.renderJobId);
    const outputProbe = await this.probe.probeVideo(outputPath);
    const file = await stat(outputPath);

    return {
      outputPath,
      durationMs: outputProbe.durationMs,
      width: outputProbe.width,
      height: outputProbe.height,
      sizeBytes: file.size,
      elapsedMs: Math.round(performance.now() - start)
    };
  }
}
