import { describe, expect, it } from "vitest";
import { canSubmitRender, isTerminalRenderStatus, renderStatusLabel } from "@/features/renders/helpers";

describe("render helpers", () => {
  it("detects terminal statuses", () => {
    expect(isTerminalRenderStatus("completed")).toBe(true);
    expect(isTerminalRenderStatus("rendering")).toBe(false);
  });

  it("maps status labels", () => {
    expect(renderStatusLabel("uploading")).toBe("Uploading");
  });

  it("checks render button eligibility", () => {
    expect(canSubmitRender({ hasProject: true, isUploading: false, hasRequiredImage: true, isSubmitting: false })).toBe(true);
    expect(canSubmitRender({ hasProject: true, isUploading: false, hasRequiredImage: false, isSubmitting: false })).toBe(false);
  });
});
