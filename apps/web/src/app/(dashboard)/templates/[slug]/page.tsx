"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowRight, Film } from "lucide-react";
import { useParams, useRouter } from "next/navigation";
import { ApiErrorView } from "@/components/feedback/api-error-view";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { createProject } from "@/features/projects/api";
import { getTemplate } from "@/features/templates/api";
import { queryKeys } from "@/lib/query/keys";

export default function TemplateDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const router = useRouter();
  const queryClient = useQueryClient();
  const query = useQuery({ queryKey: queryKeys.templates.detail(slug), queryFn: () => getTemplate(slug) });
  const mutation = useMutation({
    mutationFn: () => createProject(slug),
    onSuccess: (project) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.projects.all });
      router.push(`/projects/${project.id}/editor`);
    }
  });

  if (query.isLoading) return <div className="p-6 text-sm text-muted-foreground">Loading template...</div>;
  if (query.isError) return <div className="p-6"><ApiErrorView error={query.error} /></div>;
  const template = query.data;
  if (!template) return <div className="p-6 text-sm text-muted-foreground">Template unavailable.</div>;

  return (
    <section className="grid gap-6 p-6 lg:grid-cols-[minmax(280px,420px)_1fr]">
      <div className="aspect-[9/16] overflow-hidden rounded-lg border bg-muted">
        {template.previewVideoUrl ? (
          <video className="h-full w-full object-cover" controls src={template.previewVideoUrl} />
        ) : template.thumbnailUrl ? (
          <img alt="" className="h-full w-full object-cover" src={template.thumbnailUrl} />
        ) : (
          <div className="flex h-full items-center justify-center"><Film className="h-12 w-12 text-muted-foreground" /></div>
        )}
      </div>
      <div className="space-y-5">
        <div>
          <h1 className="text-3xl font-semibold">{template.name}</h1>
          <p className="mt-2 text-muted-foreground">{template.description}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Badge>{Math.round(template.durationMs / 1000)}s</Badge>
          <Badge>{template.aspectRatio}</Badge>
          <Badge>{template.engine}</Badge>
          {template.outputPresets.map((preset) => <Badge key={preset.id}>{preset.width}x{preset.height} {preset.fps}fps</Badge>)}
        </div>
        <Card>
          <h2 className="font-medium">Required slots</h2>
          <ul className="mt-3 space-y-2 text-sm">
            {template.slots.map((slot) => (
              <li className="flex items-center justify-between" key={slot.key}>
                <span>{slot.label}</span>
                <span className="text-muted-foreground">{slot.required ? "Required" : "Optional"} · {slot.mediaTypes.join(", ")}</span>
              </li>
            ))}
          </ul>
        </Card>
        {mutation.error ? <p className="text-sm text-danger">{mutation.error.message}</p> : null}
        <Button disabled={mutation.isPending} onClick={() => mutation.mutate()}>
          Use template <ArrowRight className="h-4 w-4" />
        </Button>
      </div>
    </section>
  );
}
