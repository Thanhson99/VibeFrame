import type { AudioSlotSettings, ImageSlotSettings, RenderInput, RenderOutputSettings } from "../../domain/RenderInput.js";

export interface FfmpegCommand {
  readonly args: readonly string[];
  readonly filterGraph: string;
}

export interface RenderCommandOptions {
  readonly input: RenderInput;
  readonly outputPath: string;
}

export function msToSeconds(ms: number): number {
  return ms / 1000;
}

export function calculateAudioTrimDuration(outputDurationMs: number, startMs: number): number {
  return Math.max(0, outputDurationMs - startMs);
}

export class FfmpegCommandBuilder {
  public build(options: RenderCommandOptions): FfmpegCommand {
    const { input, outputPath } = options;
    const hasAudio = input.slots.audio !== undefined;
    const hasTitleImage = input.slots.title?.path !== undefined;
    const filterGraph = this.buildFilterGraph(input);
    const args = [
      "-y",
      "-stream_loop",
      "-1",
      "-i",
      input.assets.backgroundVideoPath,
      "-loop",
      "1",
      "-i",
      input.slots.mainImage.path
    ];

    if (hasTitleImage && input.slots.title?.path) {
      args.push("-loop", "1", "-i", input.slots.title.path);
    }

    if (hasAudio && input.slots.audio) {
      args.push("-i", input.slots.audio.path);
    }

    args.push(
      "-filter_complex",
      filterGraph,
      "-map",
      "[vout]"
    );

    if (hasAudio) {
      args.push("-map", "[aout]");
    }

    args.push(
      "-t",
      this.formatSeconds(msToSeconds(input.output.durationMs)),
      "-r",
      String(input.output.fps),
      "-c:v",
      "libx264",
      "-pix_fmt",
      "yuv420p",
      "-movflags",
      "+faststart"
    );

    if (hasAudio) {
      args.push("-c:a", "aac");
    } else {
      args.push("-an");
    }

    args.push(outputPath);
    return { args, filterGraph };
  }

  public buildFilterGraph(input: RenderInput): string {
    const durationSeconds = this.formatSeconds(msToSeconds(input.output.durationMs));
    const background = this.buildBackgroundFilter(input.output, durationSeconds);
    const image = this.buildImageFilter(input.output, input.slots.mainImage.settings, durationSeconds);
    const hasTitleImage = input.slots.title?.path !== undefined;
    const titleInputIndex = 2;
    const audioInputIndex = hasTitleImage ? 3 : 2;
    const title = hasTitleImage ? this.buildTitleImageFilter(titleInputIndex, input.output, durationSeconds) : "[composite]copy[vout]";
    const audio = input.slots.audio
      ? `;${this.buildAudioFilter(audioInputIndex, input.output, input.slots.audio.settings)}`
      : "";

    return `${background};${image};[bg][imagev]overlay=(W-w)/2:(H-h)/2:format=auto[composite];${title}${audio}`;
  }

  public buildImageFilter(output: RenderOutputSettings, settings: ImageSlotSettings, durationSeconds: string): string {
    const scale = settings.fit === "cover"
      ? this.coverScale(output.width, output.height)
      : this.containScale(output.width, output.height);
    const fadeOutStart = this.formatSeconds(msToSeconds(output.durationMs - settings.fadeOutMs));
    const zoom = this.zoomExpression(settings.zoomFrom, settings.zoomTo, output.durationMs, output.fps);
    const alphaFilters = [
      `fade=t=in:st=0:d=${this.formatSeconds(msToSeconds(settings.fadeInMs))}:alpha=1`,
      `fade=t=out:st=${fadeOutStart}:d=${this.formatSeconds(msToSeconds(settings.fadeOutMs))}:alpha=1`
    ].join(",");

    if (settings.fit === "cover") {
      return `[1:v]${scale},crop=${output.width}:${output.height},setsar=1,format=rgba,zoompan=z='${zoom}':d=1:s=${output.width}x${output.height}:fps=${output.fps},trim=duration=${durationSeconds},setpts=PTS-STARTPTS,${alphaFilters}[imagev]`;
    }

    const fg = `[1:v]${scale},setsar=1,format=rgba,zoompan=z='${zoom}':d=1:s=${output.width}x${output.height}:fps=${output.fps},trim=duration=${durationSeconds},setpts=PTS-STARTPTS,${alphaFilters}[fg]`;
    const bg = `[1:v]scale=${output.width}:${output.height}:force_original_aspect_ratio=increase,crop=${output.width}:${output.height},boxblur=24:2,setsar=1,format=rgba,trim=duration=${durationSeconds},setpts=PTS-STARTPTS[blur]`;
    return `${bg};${fg};[blur][fg]overlay=(W-w)/2:(H-h)/2:format=auto[imagev]`;
  }

  public buildAudioFilter(inputIndex: number, output: RenderOutputSettings, settings: AudioSlotSettings): string {
    const trimDurationMs = calculateAudioTrimDuration(output.durationMs, settings.startMs);
    const fadeOutStartMs = Math.max(0, trimDurationMs - settings.fadeOutMs);
    const filters = [
      `atrim=start=${this.formatSeconds(msToSeconds(settings.startMs))}:duration=${this.formatSeconds(msToSeconds(trimDurationMs))}`,
      "asetpts=PTS-STARTPTS",
      `volume=${this.formatNumber(settings.volume)}`
    ];

    if (settings.normalize) {
      filters.push("loudnorm=I=-16:TP=-1.5:LRA=11");
    }
    if (settings.fadeInMs > 0) {
      filters.push(`afade=t=in:st=0:d=${this.formatSeconds(msToSeconds(settings.fadeInMs))}`);
    }
    if (settings.fadeOutMs > 0) {
      filters.push(`afade=t=out:st=${this.formatSeconds(msToSeconds(fadeOutStartMs))}:d=${this.formatSeconds(msToSeconds(settings.fadeOutMs))}`);
    }

    return `[${inputIndex}:a]${filters.join(",")}[aout]`;
  }

  private buildBackgroundFilter(output: RenderOutputSettings, durationSeconds: string): string {
    return `[0:v]scale=${output.width}:${output.height}:force_original_aspect_ratio=increase,crop=${output.width}:${output.height},setsar=1,trim=duration=${durationSeconds},setpts=PTS-STARTPTS[bg]`;
  }

  private buildTitleImageFilter(inputIndex: number, output: RenderOutputSettings, durationSeconds: string): string {
    const width = Math.round(output.width * 0.84);
    const y = Math.round(output.height * 0.72);
    return `[${inputIndex}:v]scale=${width}:-1,format=rgba,trim=duration=${durationSeconds},setpts=PTS-STARTPTS,fade=t=in:st=3:d=0.8:alpha=1[titlev];[composite][titlev]overlay=(W-w)/2:${y}:format=auto:enable='gte(t,3)'[vout]`;
  }

  private coverScale(width: number, height: number): string {
    return `scale=${width}:${height}:force_original_aspect_ratio=increase`;
  }

  private containScale(width: number, height: number): string {
    return `scale=${width}:${height}:force_original_aspect_ratio=decrease,pad=${width}:${height}:(ow-iw)/2:(oh-ih)/2:color=black@0`;
  }

  private zoomExpression(from: number, to: number, durationMs: number, fps: number): string {
    const frameCount = Math.max(1, Math.round((durationMs / 1000) * fps));
    const delta = to - from;
    return `${this.formatNumber(from)}+(${this.formatNumber(delta)}*on/${frameCount})`;
  }

  private formatSeconds(value: number): string {
    return value.toFixed(3).replace(/\.?0+$/, "");
  }

  private formatNumber(value: number): string {
    return value.toFixed(4).replace(/\.?0+$/, "");
  }
}
