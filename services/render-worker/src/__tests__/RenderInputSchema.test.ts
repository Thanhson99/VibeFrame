import { describe, expect, it } from "vitest";
import { parseRenderInput, renderInputSchema } from "../validators/RenderInputSchema.js";
import { createRenderInput } from "./fixtures.js";

describe("renderInputSchema", () => {
  it("validates a render payload", () => {
    const input = parseRenderInput(createRenderInput());
    expect(input.version).toBe("1.0");
    expect(input.slots.mainImage.type).toBe("image");
  });

  it("rejects a missing required image", () => {
    const validInput = createRenderInput();
    const input: unknown = {
      ...validInput,
      slots: {
        title: validInput.slots.title,
        audio: validInput.slots.audio
      }
    };
    const result = renderInputSchema.safeParse(input);
    expect(result.success).toBe(false);
  });

  it("validates fade durations against output duration", () => {
    const input = createRenderInput({
      slots: {
        mainImage: {
          type: "image",
          path: "templates/ocean-reveal/fixtures/main-image.png",
          settings: {
            fit: "cover",
            position: "center",
            zoomFrom: 1,
            zoomTo: 1.08,
            fadeInMs: 2500,
            fadeOutMs: 2500
          }
        }
      }
    });
    const result = renderInputSchema.safeParse(input);
    expect(result.success).toBe(false);
  });
});
