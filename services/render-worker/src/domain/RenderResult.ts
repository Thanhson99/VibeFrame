export interface RenderResult {
  readonly outputPath: string;
  readonly durationMs: number;
  readonly width: number;
  readonly height: number;
  readonly sizeBytes: number;
  readonly elapsedMs: number;
}
