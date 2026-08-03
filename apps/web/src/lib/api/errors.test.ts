import { describe, expect, it } from "vitest";
import { ApiError, toApiErrorPayload } from "@/lib/api/errors";

describe("API errors", () => {
  it("parses Laravel validation errors", () => {
    const payload = toApiErrorPayload({ message: "Invalid.", code: "VALIDATION_FAILED", errors: { email: ["Required."], bad: [1] } });
    expect(payload).toEqual({ message: "Invalid.", code: "VALIDATION_FAILED", errors: { email: ["Required."] } });
  });

  it("exposes status and validation errors", () => {
    const error = new ApiError(422, { message: "Invalid.", errors: { title: ["Too long."] } });
    expect(error.status).toBe(422);
    expect(error.validationErrors?.title).toEqual(["Too long."]);
  });
});
