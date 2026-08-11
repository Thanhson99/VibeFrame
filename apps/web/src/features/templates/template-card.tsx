"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ArrowRight, Clock, Film } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { createProject } from "@/features/projects/api";
import { Template } from "@/features/templates/types";
import { queryKeys } from "@/lib/query/keys";

export function TemplateCard({ template }: { template: Template }) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const mutation = useMutation({
    mutationFn: () => createProject(template.slug),
    onSuccess: (project) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.projects.all });
      router.push(`/projects/${project.id}/editor`);
    }
  });

  return (
    <Card className="flex h-full flex-col gap-4">
      <div className="aspect-[9/16] overflow-hidden rounded-md bg-muted">
        {template.thumbnailUrl ? (
          <img alt="" className="h-full w-full object-cover" src={template.thumbnailUrl} />
        ) : (
          <div className="flex h-full items-center justify-center text-muted-foreground">
            <Film className="h-10 w-10" />
          </div>
        )}
      </div>
      <div className="flex-1">
        <h2 className="font-semibold">{template.name}</h2>
        <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{template.description}</p>
        <div className="mt-3 flex flex-wrap gap-2 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1">
            <Clock className="h-3 w-3" />
            {Math.round(template.durationMs / 1000)}s
          </span>
          <span>{template.aspectRatio}</span>
          <span>{template.engine}</span>
        </div>
      </div>
      {mutation.error ? <p className="text-sm text-danger">{mutation.error.message}</p> : null}
      <div className="flex gap-2">
        <Button asChild className="flex-1" variant="secondary">
          <Link href={`/templates/${template.slug}`}>Preview</Link>
        </Button>
        <Button className="flex-1" disabled={mutation.isPending} onClick={() => mutation.mutate()}>
          Use <ArrowRight className="h-4 w-4" />
        </Button>
      </div>
    </Card>
  );
}
