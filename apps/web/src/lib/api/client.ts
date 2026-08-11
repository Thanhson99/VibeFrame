import { env } from "@/config/env";
import { ApiError, toApiErrorPayload } from "@/lib/api/errors";

type RequestBody = object | FormData | undefined;

interface ApiRequestOptions {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  body?: RequestBody;
  signal?: AbortSignal;
  csrf?: boolean;
}

function joinUrl(path: string) {
  const base = env.NEXT_PUBLIC_API_URL.replace(/\/$/, "");
  return `${base}${path.startsWith("/") ? path : `/${path}`}`;
}

async function parseResponse(response: Response): Promise<unknown> {
  const contentType = response.headers.get("content-type") ?? "";
  if (response.status === 204) {
    return null;
  }
  if (contentType.includes("application/json")) {
    return response.json();
  }
  return response.text();
}

async function ensureCsrfCookie() {
  await fetch(joinUrl("/sanctum/csrf-cookie"), {
    credentials: "include",
    headers: { Accept: "application/json" }
  });
}

export async function apiRequest<T>(path: string, options: ApiRequestOptions = {}): Promise<T> {
  const method = options.method ?? "GET";
  if (options.csrf) {
    await ensureCsrfCookie();
  }

  const isForm = options.body instanceof FormData;
  let requestBody: BodyInit | undefined;
  if (options.body instanceof FormData) {
    requestBody = options.body;
  } else if (options.body !== undefined) {
    requestBody = JSON.stringify(options.body);
  }
  const response = await fetch(joinUrl(path), {
    method,
    credentials: "include",
    signal: options.signal,
    headers: {
      Accept: "application/json",
      ...(isForm || options.body === undefined ? {} : { "Content-Type": "application/json" })
    },
    body: requestBody
  });

  const parsed = await parseResponse(response);
  if (!response.ok) {
    throw new ApiError(response.status, toApiErrorPayload(parsed));
  }

  return parsed as T;
}
