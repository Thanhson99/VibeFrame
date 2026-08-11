import { describe, expect, it } from "vitest";
import { envSchema } from "@/config/env";

describe("environment validation", () => {
  it("parses public web configuration", () => {
    const parsed = envSchema.parse({
      NEXT_PUBLIC_APP_NAME: "FrameFlow",
      NEXT_PUBLIC_API_URL: "http://localhost:8080",
      NEXT_PUBLIC_MAX_IMAGE_SIZE_MB: "25",
      NEXT_PUBLIC_MAX_AUDIO_SIZE_MB: "100",
      NEXT_PUBLIC_MAX_VIDEO_SIZE_MB: "500"
    });
    expect(parsed.NEXT_PUBLIC_MAX_IMAGE_SIZE_MB).toBe(25);
  });
});
