import { z } from "zod";

export const imageSettingsSchema = z.object({
  fit: z.enum(["cover", "contain"]),
  position: z.enum(["center", "top", "bottom", "left", "right"]),
  zoomFrom: z.number().min(0.5).max(3),
  zoomTo: z.number().min(0.5).max(3),
  fadeInMs: z.number().int().min(0),
  fadeOutMs: z.number().int().min(0)
});

export const audioSettingsSchema = z.object({
  startMs: z.number().int().min(0),
  volume: z.number().min(0).max(2),
  fadeInMs: z.number().int().min(0),
  fadeOutMs: z.number().int().min(0),
  normalize: z.boolean()
});

export type ImageSettingsValues = z.infer<typeof imageSettingsSchema>;
export type AudioSettingsValues = z.infer<typeof audioSettingsSchema>;
