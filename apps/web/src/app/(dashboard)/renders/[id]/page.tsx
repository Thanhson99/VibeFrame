"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ApiErrorView } from "@/components/feedback/api-error-view";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { cancelRender, getRender, retryRender } from "@/features/renders/api";
import { isTerminalRenderStatus, renderStatusLabel } from "@/features/renders/helpers";
import { queryKeys } from "@/lib/query/keys";

export default function RenderDetailPage() {
  const { id } = useParams<{ id: string }>();
  const queryClient = useQueryClient();
  const query = useQuery({
    queryKey: queryKeys.renders.detail(id),
    queryFn: () => getRender(id),
    refetchInterval: (state) => {
      const render = state.state.data;
      return render && isTerminalRenderStatus(render.status) ? false : 2000;
    }
  });
  const cancelMutation = useMutation({ mutationFn: () => cancelRender(id), onSuccess: (render) => queryClient.setQueryData(queryKeys.renders.detail(id), render) });
  const retryMutation = useMutation({ mutationFn: () => retryRender(id), onSuccess: (render) => queryClient.setQueryData(queryKeys.renders.detail(id), render) });

  if (query.isLoading) return <div className="p-6 text-sm text-muted-foreground">Loading render...</div>;
  if (query.isError) return <div className="p-6"><ApiErrorView error={query.error} /></div>;
  const render = query.data;
  if (!render) return <div className="p-6 text-sm text-muted-foreground">Render unavailable.</div>;

  return (
    <section className="space-y-5 p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold">{render.projectName}</h1>
          <p className="text-sm text-muted-foreground">{render.templateName}</p>
        </div>
        <Badge>{renderStatusLabel(render.status)}</Badge>
      </div>
      <Card className="space-y-3">
        <Progress value={render.progress} />
        <p className="text-sm text-muted-foreground">{render.stage ?? renderStatusLabel(render.status)} · {render.progress}%</p>
        {render.errorMessage ? <p className="rounded-md border border-danger/40 bg-danger/10 p-3 text-sm">{render.errorMessage}</p> : null}
        {render.errorCode ? <p className="text-xs text-muted-foreground">Code: {render.errorCode}</p> : null}
        <div className="flex gap-2">
          {render.canCancel ? <Button disabled={cancelMutation.isPending} onClick={() => cancelMutation.mutate()} variant="secondary">Cancel</Button> : null}
          {render.canRetry ? <Button disabled={retryMutation.isPending} onClick={() => retryMutation.mutate()} variant="secondary">Retry</Button> : null}
          <Button asChild variant="ghost"><Link href={`/projects/${render.projectId}/editor`}>Open project</Link></Button>
        </div>
      </Card>
      {render.status === "completed" ? (
        <Card className="space-y-4">
          {render.outputUrl ? <video className="max-h-[70vh] w-full rounded-md bg-black" controls src={render.outputUrl} /> : null}
          <div className="flex flex-wrap gap-2">
            {render.downloadUrl ? <Button asChild><a download href={render.downloadUrl}>Download MP4</a></Button> : null}
            <Button asChild variant="secondary"><Link href={`/projects/${render.projectId}/editor`}>Render again</Link></Button>
          </div>
          <p className="text-sm text-muted-foreground">{render.outputSizeBytes ? `${(render.outputSizeBytes / 1024 / 1024).toFixed(1)}MB` : "Output metadata unavailable."}</p>
        </Card>
      ) : null}
    </section>
  );
}
