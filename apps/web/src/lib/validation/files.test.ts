import { describe, expect, it } from "vitest";
import { validateMediaFile } from "@/lib/validation/files";

describe("file validation", () => {
  it("rejects empty files", () => {
    expect(validateMediaFile(new File([], "empty.png", { type: "image/png" }), "image")).toBe("File is empty.");
  });

  it("rejects unsupported types", () => {
    expect(validateMediaFile(new File(["x"], "bad.gif", { type: "image/gif" }), "image")).toBe("Unsupported image type.");
  });

  it("accepts supported images", () => {
    expect(validateMediaFile(new File(["x"], "ok.png", { type: "image/png" }), "image")).toBeNull();
  });
});
