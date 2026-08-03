import { describe, expect, it } from "vitest";
import { audioSettingsSchema, imageSettingsSchema } from "@/lib/validation/editor-schemas";

describe("editor schemas", () => {
  it("accepts valid image settings", () => {
    expect(imageSettingsSchema.safeParse({ fit: "cover", position: "center", zoomFrom: 1, zoomTo: 1.2, fadeInMs: 0, fadeOutMs: 200 }).success).toBe(true);
  });

  it("rejects unsafe image zoom", () => {
    expect(imageSettingsSchema.safeParse({ fit: "cover", position: "center", zoomFrom: 0.1, zoomTo: 5, fadeInMs: 0, fadeOutMs: 200 }).success).toBe(false);
  });

  it("rejects audio volume outside range", () => {
    expect(audioSettingsSchema.safeParse({ startMs: 0, volume: 3, fadeInMs: 0, fadeOutMs: 0, normalize: true }).success).toBe(false);
  });
});
