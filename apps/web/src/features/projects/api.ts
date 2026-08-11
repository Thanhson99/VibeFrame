import { apiRequest } from "@/lib/api/client";
import { AudioSettings, ImageSettings, Project } from "@/features/projects/types";

export function listProjects() {
  return apiRequest<Project[]>("/api/v1/projects");
}

export function getProject(id: string) {
  return apiRequest<Project>(`/api/v1/projects/${id}`);
}

export function createProject(templateSlug: string) {
  return apiRequest<Project>("/api/v1/projects", { method: "POST", body: { templateSlug }, csrf: true });
}

export function updateProject(
  id: string,
  payload: { title?: string; imageSettings?: ImageSettings; audioSettings?: AudioSettings; outputPresetId?: string }
) {
  return apiRequest<Project>(`/api/v1/projects/${id}`, { method: "PATCH", body: payload, csrf: true });
}

export function assignMedia(projectId: string, payload: { slot: "image" | "audio"; mediaAssetId: string | null }) {
  return apiRequest<Project>(`/api/v1/projects/${projectId}/media`, { method: "PUT", body: payload, csrf: true });
}

export function deleteProject(id: string) {
  return apiRequest<void>(`/api/v1/projects/${id}`, { method: "DELETE", csrf: true });
}
