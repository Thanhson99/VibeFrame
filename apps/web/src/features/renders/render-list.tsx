"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { ApiErrorView } from "@/components/feedback/api-error-view";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { listRenders, retryRender } from "@/features/renders/api";
import { renderStatusLabel } from "@/features/renders/helpers";
import { queryKeys } from "@/lib/query/keys";

export function RenderList() {
  const queryClient = useQueryClient();
  const query = useQuery({ queryKey: queryKeys.renders.all, queryFn: listRenders });
  const retryMutation = useMutation({
    mutationFn: retryRender,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.renders.all })
  });

  if (query.isLoading) return <p className="text-sm text-muted-foreground">Loading renders...</p>;
  if (query.isError) return <ApiErrorView error={query.error} />;
  const renders = query.data ?? [];
  if (renders.length === 0) return <Card><p className="text-sm text-muted-foreground">No render jobs yet.</p></Card>;

  return (
    <div className="space-y-3">
      {renders.map((render) => (
        <Card className="grid gap-3 md:grid-cols-[1fr_180px_auto]" key={render.id}>
          <div>
            <h2 className="font-medium">{render.projectName}</h2>
            <p className="text-sm text-muted-foreground">{render.templateName} · Created {new Date(render.createdAt).toLocaleString()}</p>
            <div className="mt-2 flex gap-2"><Badge>{renderStatusLabel(render.status)}</Badge>{render.completedAt ? <Badge>{new Date(render.completedAt).toLocaleString()}</Badge> : null}</div>
          </div>
          <div className="self-center"><Progress value={render.progress} /><p className="mt-1 text-xs text-muted-foreground">{render.progress}%</p></div>
          <div className="flex items-center gap-2">
            <Button asChild variant="secondary"><Link href={`/renders/${render.id}`}>View</Link></Button>
            {render.canRetry ? <Button disabled={retryMutation.isPending} onClick={() => retryMutation.mutate(render.id)} variant="ghost">Retry</Button> : null}
          </div>
        </Card>
      ))}
    </div>
  );
}
