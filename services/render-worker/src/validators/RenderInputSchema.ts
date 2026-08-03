import { z } from "zod";
import type { RenderInput } from "../domain/RenderInput.js";

const positiveInt = z.number().int().positive();
const nonNegativeInt = z.number().int().min(0);

const imageSettingsSchema = z
  .object({
    fit: z.enum(["cover", "contain"]),
    position: z.literal("center"),
    zoomFrom: z.number().min(1).max(3),
    zoomTo: z.number().min(1).max(3),
    fadeInMs: nonNegativeInt,
    fadeOutMs: nonNegativeInt
  })
  .superRefine((settings, ctx) => {
    if (settings.zoomTo < settings.zoomFrom) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["zoomTo"],
        message: "zoomTo must be greater than or equal to zoomFrom"
      });
    }
  });

const audioSettingsSchema = z.object({
  startMs: nonNegativeInt,
  volume: z.number().min(0).max(2),
  fadeInMs: nonNegativeInt,
  fadeOutMs: nonNegativeInt,
  normalize: z.boolean()
});

export const renderInputSchema = z
  .object({
    version: z.literal("1.0"),
    renderJobId: z.string().min(1),
    template: z.object({
      id: z.string().regex(/^[a-z0-9-]+$/),
      version: z.string().min(1)
    }),
    output: z.object({
      width: positiveInt,
      height: positiveInt,
      fps: positiveInt.max(120),
      durationMs: positiveInt,
      format: z.literal("mp4")
    }),
    assets: z.object({
      backgroundVideoPath: z.string().min(1)
    }),
    slots: z.object({
      mainImage: z.object({
        type: z.literal("image"),
        path: z.string().min(1),
        settings: imageSettingsSchema
      }),
      title: z
        .object({
          type: z.literal("text"),
          value: z.string().max(120),
          path: z.string().min(1).optional()
        })
        .optional(),
      audio: z
        .object({
          type: z.literal("audio"),
          path: z.string().min(1),
          settings: audioSettingsSchema
        })
        .optional()
    })
  })
  .superRefine((input, ctx) => {
    const durationMs = input.output.durationMs;
    const imageFadeMs = input.slots.mainImage.settings.fadeInMs + input.slots.mainImage.settings.fadeOutMs;
    if (imageFadeMs > durationMs) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["slots", "mainImage", "settings"],
        message: "Image fade durations must fit within output duration"
      });
    }

    const audio = input.slots.audio;
    if (audio && audio.settings.fadeInMs + audio.settings.fadeOutMs > durationMs) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["slots", "audio", "settings"],
        message: "Audio fade durations must fit within output duration"
      });
    }
  });

export function parseRenderInput(value: unknown): RenderInput {
  return renderInputSchema.parse(value);
}
