"use client";

import { useQueries } from "@tanstack/react-query";
import Link from "next/link";
import { ApiErrorView } from "@/components/feedback/api-error-view";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { listProjects } from "@/features/projects/api";
import { listRenders } from "@/features/renders/api";
import { queryKeys } from "@/lib/query/keys";

export function DashboardOverview() {
  const [projectsQuery, rendersQuery] = useQueries({
    queries: [
      { queryKey: queryKeys.projects.all, queryFn: listProjects },
      { queryKey: queryKeys.renders.all, queryFn: listRenders }
    ]
  });

  if (projectsQuery.isError) return <ApiErrorView error={projectsQuery.error} />;
  if (rendersQuery.isError) return <ApiErrorView error={rendersQuery.error} />;

  const projects = projectsQuery.data ?? [];
  const renders = rendersQuery.data ?? [];
  const rendering = renders.filter((render) => ["queued", "preparing", "rendering", "uploading"].includes(render.status)).length;
  const completed = renders.filter((render) => render.status === "completed").length;
  const failed = renders.filter((render) => render.status === "failed").length;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold">Dashboard</h1>
          <p className="text-sm text-muted-foreground">Project and render activity from the API.</p>
        </div>
        <Button asChild><Link href="/templates">Create video</Link></Button>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card><p className="text-sm text-muted-foreground">Total projects</p><p className="mt-2 text-3xl font-semibold">{projects.length}</p></Card>
        <Card><p className="text-sm text-muted-foreground">Rendering jobs</p><p className="mt-2 text-3xl font-semibold">{rendering}</p></Card>
        <Card><p className="text-sm text-muted-foreground">Completed renders</p><p className="mt-2 text-3xl font-semibold">{completed}</p></Card>
        <Card><p className="text-sm text-muted-foreground">Failed renders</p><p className="mt-2 text-3xl font-semibold">{failed}</p></Card>
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <h2 className="font-medium">Recent projects</h2>
          <div className="mt-3 space-y-2 text-sm">
            {projects.slice(0, 5).map((project) => <Link className="block rounded-md p-2 hover:bg-muted" href={`/projects/${project.id}/editor`} key={project.id}>{project.name}</Link>)}
            {projects.length === 0 ? <p className="text-muted-foreground">No projects yet.</p> : null}
          </div>
        </Card>
        <Card>
          <h2 className="font-medium">Recent renders</h2>
          <div className="mt-3 space-y-2 text-sm">
            {renders.slice(0, 5).map((render) => <Link className="block rounded-md p-2 hover:bg-muted" href={`/renders/${render.id}`} key={render.id}>{render.projectName} · {render.status}</Link>)}
            {renders.length === 0 ? <p className="text-muted-foreground">No renders yet.</p> : null}
          </div>
        </Card>
      </div>
    </div>
  );
}
