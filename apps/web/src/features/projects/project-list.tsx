"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Pencil, Trash2 } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { ApiErrorView } from "@/components/feedback/api-error-view";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger
} from "@/components/ui/dialog";
import { deleteProject, listProjects } from "@/features/projects/api";
import { Project } from "@/features/projects/types";
import { queryKeys } from "@/lib/query/keys";

export function ProjectList() {
  const [projectToDelete, setProjectToDelete] = useState<Project | null>(null);
  const queryClient = useQueryClient();
  const query = useQuery({ queryKey: queryKeys.projects.all, queryFn: listProjects });
  const deleteMutation = useMutation({
    mutationFn: deleteProject,
    onSuccess: () => {
      setProjectToDelete(null);
      queryClient.invalidateQueries({ queryKey: queryKeys.projects.all });
    }
  });

  if (query.isLoading) return <p className="text-sm text-muted-foreground">Loading projects...</p>;
  if (query.isError) return <ApiErrorView error={query.error} />;
  const projects = query.data ?? [];
  if (projects.length === 0) {
    return (
      <Card>
        <p className="font-medium">You have no projects yet.</p>
        <p className="mt-1 text-sm text-muted-foreground">Choose a template to create your first video.</p>
        <Button asChild className="mt-4"><Link href="/templates">Choose template</Link></Button>
      </Card>
    );
  }

  return (
    <div className="space-y-3">
      {projects.map((project) => (
        <Card className="grid gap-3 md:grid-cols-[1fr_auto]" key={project.id}>
          <div>
            <h2 className="font-medium">{project.name}</h2>
            <p className="text-sm text-muted-foreground">{project.template.name} · Updated {new Date(project.updatedAt).toLocaleString()}</p>
            <div className="mt-2 flex gap-2"><Badge>{project.status}</Badge>{project.latestRender ? <Badge>{project.latestRender.status}</Badge> : null}</div>
          </div>
          <div className="flex items-center gap-2">
            <Button asChild variant="secondary"><Link href={`/projects/${project.id}/editor`}><Pencil className="h-4 w-4" />Edit</Link></Button>
            <Dialog open={projectToDelete?.id === project.id} onOpenChange={(open) => setProjectToDelete(open ? project : null)}>
              <DialogTrigger asChild>
                <Button aria-label={`Delete ${project.name}`} disabled={deleteMutation.isPending} variant="danger">
                  <Trash2 className="h-4 w-4" />
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Delete project</DialogTitle>
                  <DialogDescription>
                    Delete {project.name}? This removes the project from the list after the API confirms deletion.
                  </DialogDescription>
                </DialogHeader>
                {deleteMutation.error ? <ApiErrorView error={deleteMutation.error} /> : null}
                <DialogFooter>
                  <DialogClose asChild>
                    <Button disabled={deleteMutation.isPending} variant="ghost">Cancel</Button>
                  </DialogClose>
                  <Button disabled={deleteMutation.isPending} onClick={() => deleteMutation.mutate(project.id)} variant="danger">
                    Delete
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>
        </Card>
      ))}
    </div>
  );
}
