import { apiRequest } from "@/lib/api/client";
import { Template } from "@/features/templates/types";

export function listTemplates() {
  return apiRequest<Template[]>("/api/v1/templates");
}

export function getTemplate(slug: string) {
  return apiRequest<Template>(`/api/v1/templates/${slug}`);
}
