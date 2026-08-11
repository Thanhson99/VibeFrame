"use client";

import { useQuery } from "@tanstack/react-query";
import { ApiErrorView } from "@/components/feedback/api-error-view";
import { listTemplates } from "@/features/templates/api";
import { TemplateCard } from "@/features/templates/template-card";
import { queryKeys } from "@/lib/query/keys";

export function TemplateGallery() {
  const query = useQuery({ queryKey: queryKeys.templates.all, queryFn: listTemplates });

  if (query.isLoading) {
    return <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{[1, 2, 3, 4].map((item) => <div className="h-80 rounded-lg border bg-muted" key={item} />)}</div>;
  }
  if (query.isError) {
    return <ApiErrorView error={query.error} />;
  }
  const templates = query.data ?? [];
  if (templates.length === 0) {
    return <p className="text-sm text-muted-foreground">No templates are available.</p>;
  }

  return <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{templates.map((template) => <TemplateCard key={template.slug} template={template} />)}</div>;
}
