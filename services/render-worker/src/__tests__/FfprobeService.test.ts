import { describe, expect, it } from "vitest";
import { FfprobeService } from "../infrastructure/ffmpeg/FfprobeService.js";

describe("FfprobeService validation", () => {
  it("rejects unsupported image extensions before probing", async () => {
    const service = new FfprobeService();
    await expect(service.probeImage("fixtures/not-supported.gif")).rejects.toMatchObject({
      code: "UNSUPPORTED_IMAGE_FORMAT"
    });
  });

  it("rejects unsupported audio extensions before probing", async () => {
    const service = new FfprobeService();
    await expect(service.probeAudio("fixtures/not-supported.ogg")).rejects.toMatchObject({
      code: "UNSUPPORTED_AUDIO_FORMAT"
    });
  });
});
