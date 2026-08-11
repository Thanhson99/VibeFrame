import { Template } from "@/features/templates/types";
import { Render } from "@/features/renders/types";

export interface MediaAsset {
  id: string;
  type: "image" | "audio" | "video";
  filename: string;
  sizeBytes: number;
  mimeType: string;
  durationMs?: number;
  previewUrl?: string;
}

export interface ProjectSettings {
  image?: ImageSettings;
  audio?: AudioSettings;
  outputPresetId?: string;
}

export interface ImageSettings {
  fit: "cover" | "contain";
  position: "center" | "top" | "bottom" | "left" | "right";
  zoomFrom: number;
  zoomTo: number;
  fadeInMs: number;
  fadeOutMs: number;
}

export interface AudioSettings {
  startMs: number;
  volume: number;
  fadeInMs: number;
  fadeOutMs: number;
  normalize: boolean;
}

export interface Project {
  id: string;
  name: string;
  status: string;
  template: Template;
  title?: string;
  media: {
    image?: MediaAsset;
    audio?: MediaAsset;
  };
  settings: ProjectSettings;
  latestRender?: Render;
  updatedAt: string;
  createdAt: string;
}
