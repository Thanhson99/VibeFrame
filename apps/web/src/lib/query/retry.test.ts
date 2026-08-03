import { describe, expect, it } from "vitest";
import { ApiError } from "@/lib/api/errors";
import { queryRetry } from "@/lib/query/retry";

describe("query retry policy", () => {
  it("does not retry auth and validation failures", () => {
    expect(queryRetry(0, new ApiError(401, { message: "Unauthorized" }))).toBe(false);
    expect(queryRetry(0, new ApiError(403, { message: "Forbidden" }))).toBe(false);
    expect(queryRetry(0, new ApiError(422, { message: "Invalid" }))).toBe(false);
  });

  it("retries transient failures twice", () => {
    expect(queryRetry(1, new Error("Network"))).toBe(true);
    expect(queryRetry(2, new Error("Network"))).toBe(false);
  });
});
