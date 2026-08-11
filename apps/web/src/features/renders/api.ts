import { apiRequest } from "@/lib/api/client";
import { Render } from "@/features/renders/types";

export function listRenders() {
  return apiRequest<Render[]>("/api/v1/renders");
}

export function getRender(id: string) {
  return apiRequest<Render>(`/api/v1/renders/${id}`);
}

export function createRender(projectId: string) {
  return apiRequest<Render>("/api/v1/renders", { method: "POST", body: { projectId }, csrf: true });
}

export function cancelRender(id: string) {
  return apiRequest<Render>(`/api/v1/renders/${id}/cancel`, { method: "POST", csrf: true });
}

export function retryRender(id: string) {
  return apiRequest<Render>(`/api/v1/renders/${id}/retry`, { method: "POST", csrf: true });
}
