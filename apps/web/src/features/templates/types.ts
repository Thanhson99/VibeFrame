export interface TemplateSlot {
  key: string;
  label: string;
  required: boolean;
  mediaTypes: string[];
  maxLength?: number;
}

export interface Template {
  slug: string;
  name: string;
  description: string;
  durationMs: number;
  aspectRatio: string;
  engine: string;
  thumbnailUrl?: string;
  previewVideoUrl?: string;
  outputPresets: OutputPreset[];
  slots: TemplateSlot[];
}

export interface OutputPreset {
  id: string;
  label: string;
  width: number;
  height: number;
  fps: number;
  format: "mp4";
}
