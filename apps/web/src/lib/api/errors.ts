export interface ApiErrorPayload {
  message: string;
  code?: string;
  errors?: Record<string, string[]>;
}

export class ApiError extends Error {
  readonly status: number;
  readonly code?: string;
  readonly validationErrors?: Record<string, string[]>;

  constructor(status: number, payload: ApiErrorPayload) {
    super(payload.message);
    this.name = "ApiError";
    this.status = status;
    this.code = payload.code;
    this.validationErrors = payload.errors;
  }
}

export function toApiErrorPayload(value: unknown): ApiErrorPayload {
  if (typeof value !== "object" || value === null) {
    return { message: "Unexpected API error." };
  }
  const record = value as Record<string, unknown>;
  const message = typeof record.message === "string" ? record.message : "Request failed.";
  const code = typeof record.code === "string" ? record.code : undefined;
  const errors =
    typeof record.errors === "object" && record.errors !== null
      ? Object.fromEntries(
          Object.entries(record.errors as Record<string, unknown>).filter(
            (entry): entry is [string, string[]] =>
              Array.isArray(entry[1]) && entry[1].every((item) => typeof item === "string")
          )
        )
      : undefined;

  return { message, code, errors };
}
