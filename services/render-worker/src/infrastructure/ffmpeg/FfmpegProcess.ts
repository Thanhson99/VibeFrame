import { spawn } from "node:child_process";
import { RenderError } from "../../domain/RenderError.js";
import type { Logger } from "../../logging/Logger.js";
import { FfmpegProgressParser } from "./FfmpegProgressParser.js";

export class FfmpegProcess {
  public constructor(
    private readonly ffmpegPath: string = process.env.FFMPEG_PATH ?? "ffmpeg",
    private readonly logger?: Logger
  ) {}

  public async run(args: readonly string[], renderJobId: string): Promise<void> {
    const parser = new FfmpegProgressParser();
    const progressArgs = [...args.slice(0, -1), "-progress", "pipe:2", "-nostats", args.at(-1) ?? ""];

    await new Promise<void>((resolve, reject) => {
      const child = spawn(this.ffmpegPath, progressArgs, { stdio: ["ignore", "pipe", "pipe"] });
      let stderr = "";

      child.stderr.setEncoding("utf8");
      child.stderr.on("data", (chunk: string) => {
        stderr += chunk;
        const progress = parser.parse(chunk);
        if (progress) {
          this.logger?.info("ffmpeg progress", { renderJobId, outTimeMs: progress.outTimeMs });
        }
      });
      child.on("error", (error) => {
        reject(new RenderError("FFMPEG_SPAWN_FAILED", error.message));
      });
      child.on("close", (code) => {
        if (code === 0) {
          resolve();
          return;
        }
        reject(new RenderError("FFMPEG_FAILED", this.sanitize(stderr)));
      });
    });
  }

  private sanitize(message: string): string {
    return message.replace(/https?:\/\/\S+/g, "[url]").slice(-2000);
  }
}
