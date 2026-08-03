export interface FfmpegProgress {
  readonly outTimeMs: number;
  readonly progress?: "continue" | "end" | undefined;
}

export class FfmpegProgressParser {
  public parse(chunk: string): FfmpegProgress | null {
    const lines = chunk.split(/\r?\n/);
    let outTimeMs: number | undefined;
    let progress: "continue" | "end" | undefined;

    for (const line of lines) {
      const [key, value] = line.split("=");
      if (key === "out_time_ms" && value) {
        const parsed = Number.parseInt(value, 10);
        if (Number.isFinite(parsed)) {
          outTimeMs = Math.round(parsed / 1000);
        }
      }
      if (key === "progress" && (value === "continue" || value === "end")) {
        progress = value;
      }
    }

    if (outTimeMs === undefined && progress === undefined) {
      return null;
    }

    return { outTimeMs: outTimeMs ?? 0, progress };
  }
}
