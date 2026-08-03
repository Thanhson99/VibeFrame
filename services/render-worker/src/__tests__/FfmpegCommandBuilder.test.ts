import { describe, expect, it } from "vitest";
import { calculateAudioTrimDuration, FfmpegCommandBuilder } from "../infrastructure/ffmpeg/FfmpegCommandBuilder.js";
import { createRenderInput } from "./fixtures.js";

describe("FfmpegCommandBuilder", () => {
  it("builds cover image filters", () => {
    const builder = new FfmpegCommandBuilder();
    const graph = builder.buildFilterGraph(createRenderInput());
    expect(graph).toContain("force_original_aspect_ratio=increase");
    expect(graph).toContain("crop=320:568");
    expect(graph).toContain("zoompan");
  });

  it("builds contain image filters with blur background", () => {
    const builder = new FfmpegCommandBuilder();
    const input = createRenderInput({
      slots: {
        mainImage: {
          type: "image",
          path: "templates/ocean-reveal/fixtures/main-image.png",
          settings: {
            fit: "contain",
            position: "center",
            zoomFrom: 1,
            zoomTo: 1.08,
            fadeInMs: 300,
            fadeOutMs: 300
          }
        }
      }
    });
    const graph = builder.buildFilterGraph(input);
    expect(graph).toContain("force_original_aspect_ratio=decrease");
    expect(graph).toContain("boxblur=24:2");
    expect(graph).toContain("pad=320:568");
  });

  it("calculates audio trim duration", () => {
    expect(calculateAudioTrimDuration(3000, 500)).toBe(2500);
    expect(calculateAudioTrimDuration(3000, 4000)).toBe(0);
  });

  it("generates ffmpeg arguments without raw shell strings", () => {
    const builder = new FfmpegCommandBuilder();
    const command = builder.build({ input: createRenderInput(), outputPath: "storage/outputs/test.mp4" });
    expect(command.args).toContain("-filter_complex");
    expect(command.args).toContain("libx264");
    expect(command.args.at(-1)).toBe("storage/outputs/test.mp4");
  });

  it("omits audio mapping when audio is absent", () => {
    const builder = new FfmpegCommandBuilder();
    const command = builder.build({
      input: createRenderInput({
        slots: {
          audio: undefined
        }
      }),
      outputPath: "storage/outputs/test.mp4"
    });
    expect(command.args).toContain("-an");
    expect(command.filterGraph).not.toContain("[aout]");
  });
});
