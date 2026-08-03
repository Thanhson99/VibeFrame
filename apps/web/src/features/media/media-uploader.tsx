"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Upload, X } from "lucide-react";
import { ChangeEvent, useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { acceptedTypes, MediaKind, validateImageDecodes, validateMediaFile } from "@/lib/validation/files";
import { assignMedia } from "@/features/projects/api";
import { MediaAsset } from "@/features/projects/types";
import { uploadMedia } from "@/features/media/api";
import { queryKeys } from "@/lib/query/keys";

export function MediaUploader({
  projectId,
  kind,
  asset,
  onUploadStateChange
}: {
  projectId: string;
  kind: MediaKind;
  asset?: MediaAsset;
  onUploadStateChange?: (kind: MediaKind, isUploading: boolean) => void;
}) {
  const [localUrl, setLocalUrl] = useState<string>();
  const [error, setError] = useState<string>();
  const abortRef = useRef<AbortController | null>(null);
  const queryClient = useQueryClient();
  const mutation = useMutation({
    mutationFn: async (file: File) => {
      const controller = new AbortController();
      abortRef.current = controller;
      const media = await uploadMedia(file, controller.signal);
      return assignMedia(projectId, { slot: kind, mediaAssetId: media.id });
    },
    onSuccess: (project) => {
      queryClient.setQueryData(queryKeys.projects.detail(projectId), project);
      queryClient.invalidateQueries({ queryKey: queryKeys.projects.all });
    }
  });
  const removeMutation = useMutation({
    mutationFn: () => assignMedia(projectId, { slot: kind, mediaAssetId: null }),
    onSuccess: (project) => queryClient.setQueryData(queryKeys.projects.detail(projectId), project)
  });

  useEffect(() => () => {
    if (localUrl) URL.revokeObjectURL(localUrl);
  }, [localUrl]);

  useEffect(() => {
    onUploadStateChange?.(kind, mutation.isPending);
  }, [kind, mutation.isPending, onUploadStateChange]);

  async function onFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    const validationError = validateMediaFile(file, kind);
    setError(validationError ?? undefined);
    if (validationError) return;
    if (kind === "image") {
      const decodeError = await validateImageDecodes(file);
      setError(decodeError ?? undefined);
      if (decodeError) return;
    }
    if (localUrl) URL.revokeObjectURL(localUrl);
    setLocalUrl(URL.createObjectURL(file));
    mutation.mutate(file);
  }

  return (
    <div className="space-y-3 rounded-md border p-3">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium">{kind === "image" ? "Main image" : "Optional audio"}</p>
          {asset ? (
            <p className="text-xs text-muted-foreground">
              {asset.filename} · {(asset.sizeBytes / 1024 / 1024).toFixed(1)}MB
              {asset.durationMs ? ` · ${Math.round(asset.durationMs / 1000)}s` : ""}
            </p>
          ) : null}
        </div>
        {asset ? (
          <Button aria-label={`Remove ${kind}`} disabled={removeMutation.isPending} onClick={() => removeMutation.mutate()} variant="ghost">
            <X className="h-4 w-4" />
          </Button>
        ) : null}
      </div>
      {kind === "image" && (localUrl || asset?.previewUrl) ? (
        <img alt="" className="max-h-48 w-full rounded-md object-cover" src={localUrl ?? asset?.previewUrl} />
      ) : null}
      {kind === "audio" && asset?.previewUrl ? <audio controls src={asset.previewUrl} className="w-full" /> : null}
      <label className="flex cursor-pointer items-center justify-center gap-2 rounded-md border border-dashed p-4 text-sm hover:bg-muted" tabIndex={0}>
        <Upload className="h-4 w-4" />
        {asset ? `Replace ${kind}` : `Upload ${kind}`}
        <input accept={acceptedTypes(kind)} className="sr-only" onChange={onFile} type="file" />
      </label>
      {mutation.isPending ? (
        <div className="space-y-2 text-xs text-muted-foreground">
          <div aria-label={`${kind} upload progress`} aria-valuetext="Uploading" role="progressbar" className="h-2 overflow-hidden rounded-sm bg-muted">
            <div className="h-full w-2/3 animate-pulse bg-primary" />
          </div>
          Uploading...
          <Button onClick={() => abortRef.current?.abort()} type="button" variant="ghost">Cancel upload</Button>
        </div>
      ) : null}
      {error ?? mutation.error?.message ? <p className="text-sm text-danger">{error ?? mutation.error?.message}</p> : null}
    </div>
  );
}
