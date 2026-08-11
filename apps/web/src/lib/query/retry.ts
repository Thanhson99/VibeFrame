import { ApiError } from "@/lib/api/errors";

export function queryRetry(failureCount: number, error: Error) {
  if (error instanceof ApiError && [401, 403, 422].includes(error.status)) {
    return false;
  }
  return failureCount < 2;
}
