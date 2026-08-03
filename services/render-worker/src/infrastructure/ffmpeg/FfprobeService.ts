import { spawn } from "node:child_process";
import { extname } from "node:path";
import { RenderError } from "../../domain/RenderError.js";

export interface VideoProbe {
  readonly kind: "video";
  readonly width: number;
  readonly height: number;
  readonly durationMs: number;
  readonly format: string;
}

export interface ImageProbe {
  readonly kind: "image";
  readonly width: number;
  readonly height: number;
  readonly format: string;
}

export interface AudioProbe {
  readonly kind: "audio";
  readonly durationMs: number;
  readonly format: string;
}

interface FfprobeStream {
  readonly codec_type?: string;
  readonly width?: number;
  readonly height?: number;
  readonly codec_name?: string;
}

interface FfprobeFormat {
  readonly duration?: string;
  readonly format_name?: string;
}

interface FfprobeJson {
  readonly streams?: readonly FfprobeStream[];
  readonly format?: FfprobeFormat;
}

export class FfprobeService {
  public constructor(private readonly ffprobePath: string = process.env.FFPROBE_PATH ?? "ffprobe") {}

  public async probeImage(path: string): Promise<ImageProbe> {
    this.assertAllowedExtension(path, [".jpg", ".jpeg", ".png", ".webp"], "UNSUPPORTED_IMAGE_FORMAT");
    const data = await this.probe(path);
    const stream = data.streams?.find((item) => item.codec_type === "video");
    if (!stream?.width || !stream.height || !stream.codec_name) {
      throw new RenderError("INVALID_IMAGE", "Image probe did not return width, height, and format");
    }

    return { kind: "image", width: stream.width, height: stream.height, format: stream.codec_name };
  }

  public async probeAudio(path: string): Promise<AudioProbe> {
    this.assertAllowedExtension(path, [".mp3", ".wav", ".m4a", ".aac"], "UNSUPPORTED_AUDIO_FORMAT");
    const data = await this.probe(path);
    const stream = data.streams?.find((item) => item.codec_type === "audio");
    if (!stream) {
      throw new RenderError("INVALID_AUDIO", "Audio probe did not return an audio stream");
    }

    return {
      kind: "audio",
      durationMs: this.durationToMs(data.format?.duration),
      format: data.format?.format_name ?? stream.codec_name ?? "unknown"
    };
  }

  public async probeVideo(path: string): Promise<VideoProbe> {
    const data = await this.probe(path);
    const stream = data.streams?.find((item) => item.codec_type === "video");
    if (!stream?.width || !stream.height) {
      throw new RenderError("INVALID_VIDEO", "Video probe did not return a video stream");
    }

    return {
      kind: "video",
      width: stream.width,
      height: stream.height,
      durationMs: this.durationToMs(data.format?.duration),
      format: data.format?.format_name ?? "unknown"
    };
  }

  public async hasAudioStream(path: string): Promise<boolean> {
    const data = await this.probe(path);
    return data.streams?.some((item) => item.codec_type === "audio") ?? false;
  }

  private async probe(path: string): Promise<FfprobeJson> {
    const args = ["-v", "error", "-print_format", "json", "-show_format", "-show_streams", path];
    const output = await new Promise<string>((resolve, reject) => {
      const child = spawn(this.ffprobePath, args, { stdio: ["ignore", "pipe", "pipe"] });
      let stdout = "";
      let stderr = "";

      child.stdout.setEncoding("utf8");
      child.stderr.setEncoding("utf8");
      child.stdout.on("data", (chunk: string) => {
        stdout += chunk;
      });
      child.stderr.on("data", (chunk: string) => {
        stderr += chunk;
      });
      child.on("error", (error) => {
        reject(new RenderError("FFPROBE_SPAWN_FAILED", error.message));
      });
      child.on("close", (code) => {
        if (code === 0) {
          resolve(stdout);
          return;
        }
        reject(new RenderError("FFPROBE_FAILED", this.sanitize(stderr)));
      });
    });

    return JSON.parse(output) as FfprobeJson;
  }

  private assertAllowedExtension(path: string, extensions: readonly string[], code: string): void {
    const extension = extname(path).toLowerCase();
    if (!extensions.includes(extension)) {
      throw new RenderError(code, `Unsupported file extension: ${extension}`);
    }
  }

  private durationToMs(duration: string | undefined): number {
    if (!duration) {
      return 0;
    }
    return Math.round(Number.parseFloat(duration) * 1000);
  }

  private sanitize(message: string): string {
    return message.replace(/https?:\/\/\S+/g, "[url]");
  }
}
