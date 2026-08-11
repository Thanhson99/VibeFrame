import { apiRequest } from "@/lib/api/client";
import { MediaAsset } from "@/features/projects/types";

export function uploadMedia(file: File, signal?: AbortSignal) {
  const body = new FormData();
  body.append("file", file);
  return apiRequest<MediaAsset>("/api/v1/media", { method: "POST", body, signal, csrf: true });
}
