export type RenderFormat = "mp4";
export type ImageFit = "cover" | "contain";
export type SlotType = "image" | "audio" | "text";

export interface RenderOutputSettings {
  readonly width: number;
  readonly height: number;
  readonly fps: number;
  readonly durationMs: number;
  readonly format: RenderFormat;
}

export interface ImageSlotSettings {
  readonly fit: ImageFit;
  readonly position: "center";
  readonly zoomFrom: number;
  readonly zoomTo: number;
  readonly fadeInMs: number;
  readonly fadeOutMs: number;
}

export interface AudioSlotSettings {
  readonly startMs: number;
  readonly volume: number;
  readonly fadeInMs: number;
  readonly fadeOutMs: number;
  readonly normalize: boolean;
}

export interface ImageSlot {
  readonly type: "image";
  readonly path: string;
  readonly settings: ImageSlotSettings;
}

export interface AudioSlot {
  readonly type: "audio";
  readonly path: string;
  readonly settings: AudioSlotSettings;
}

export interface TextSlot {
  readonly type: "text";
  readonly value: string;
  readonly path?: string | undefined;
}

export interface RenderInput {
  readonly version: "1.0";
  readonly renderJobId: string;
  readonly template: {
    readonly id: string;
    readonly version: string;
  };
  readonly output: RenderOutputSettings;
  readonly assets: {
    readonly backgroundVideoPath: string;
  };
  readonly slots: {
    readonly mainImage: ImageSlot;
    readonly title?: TextSlot | undefined;
    readonly audio?: AudioSlot | undefined;
  };
}
