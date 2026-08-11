"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Save, Video } from "lucide-react";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import { ApiErrorView } from "@/components/feedback/api-error-view";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { useEditorStore } from "@/features/editor/store";
import { createRender } from "@/features/renders/api";
import { canSubmitRender } from "@/features/renders/helpers";
import { MediaUploader } from "@/features/media/media-uploader";
import { getProject, updateProject } from "@/features/projects/api";
import { AudioSettings, ImageSettings } from "@/features/projects/types";
import { queryKeys } from "@/lib/query/keys";
import { MediaKind } from "@/lib/validation/files";
import { audioSettingsSchema, imageSettingsSchema } from "@/lib/validation/editor-schemas";

const defaultImage: ImageSettings = { fit: "cover", position: "center", zoomFrom: 1, zoomTo: 1.15, fadeInMs: 400, fadeOutMs: 400 };
const defaultAudio: AudioSettings = { startMs: 0, volume: 1, fadeInMs: 250, fadeOutMs: 500, normalize: true };

export function EditorPage({ projectId }: { projectId: string }) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const projectQuery = useQuery({ queryKey: queryKeys.projects.detail(projectId), queryFn: () => getProject(projectId) });
  const [title, setTitle] = useState("");
  const [imageSettings, setImageSettings] = useState(defaultImage);
  const [audioSettings, setAudioSettings] = useState(defaultAudio);
  const [outputPresetId, setOutputPresetId] = useState<string>();
  const [uploads, setUploads] = useState({ image: false, audio: false });
  const activePanel = useEditorStore((state) => state.activePanel);
  const setActivePanel = useEditorStore((state) => state.setActivePanel);
  const storeTitle = useEditorStore((state) => state.setTitle);
  const storeImageSettings = useEditorStore((state) => state.setImageSettings);
  const storeAudioSettings = useEditorStore((state) => state.setAudioSettings);

  useEffect(() => {
    if (!projectQuery.data) return;
    setTitle(projectQuery.data.title ?? "");
    setImageSettings(projectQuery.data.settings.image ?? defaultImage);
    setAudioSettings(projectQuery.data.settings.audio ?? defaultAudio);
    setOutputPresetId(projectQuery.data.settings.outputPresetId ?? projectQuery.data.template.outputPresets[0]?.id);
  }, [projectQuery.data]);

  useEffect(() => {
    storeTitle(title);
    storeImageSettings(imageSettings);
    storeAudioSettings(audioSettings);
  }, [audioSettings, imageSettings, storeAudioSettings, storeImageSettings, storeTitle, title]);

  const saveMutation = useMutation({
    mutationFn: () => updateProject(projectId, { title, imageSettings, audioSettings, outputPresetId }),
    onSuccess: (project) => queryClient.setQueryData(queryKeys.projects.detail(projectId), project)
  });
  const renderMutation = useMutation({
    mutationFn: async () => {
      await updateProject(projectId, { title, imageSettings, audioSettings, outputPresetId });
      return createRender(projectId);
    },
    onSuccess: (render) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.renders.all });
      router.push(`/renders/${render.id}`);
    }
  });

  const canRender = useMemo(
    () =>
      canSubmitRender({
        hasProject: Boolean(projectQuery.data),
        isUploading: uploads.image || uploads.audio,
        hasRequiredImage: Boolean(projectQuery.data?.media.image),
        isSubmitting: renderMutation.isPending,
        activeRender: projectQuery.data?.latestRender
      }) &&
      imageSettingsSchema.safeParse(imageSettings).success &&
      audioSettingsSchema.safeParse(audioSettings).success,
    [audioSettings, imageSettings, projectQuery.data, renderMutation.isPending, uploads.audio, uploads.image]
  );

  const onUploadStateChange = useCallback((kind: MediaKind, isUploading: boolean) => {
    setUploads((current) => ({ ...current, [kind]: isUploading }));
  }, []);

  if (projectQuery.isLoading) return <div className="p-6 text-sm text-muted-foreground">Loading editor...</div>;
  if (projectQuery.isError) return <div className="p-6"><ApiErrorView error={projectQuery.error} /></div>;
  const project = projectQuery.data;
  if (!project) return <div className="p-6 text-sm text-muted-foreground">Project unavailable.</div>;
  const titleLimit = project.template.slots.find((slot) => slot.key === "title")?.maxLength ?? 80;
  const hasUnsavedChanges =
    title !== (project.title ?? "") ||
    JSON.stringify(imageSettings) !== JSON.stringify(project.settings.image ?? defaultImage) ||
    JSON.stringify(audioSettings) !== JSON.stringify(project.settings.audio ?? defaultAudio) ||
    outputPresetId !== (project.settings.outputPresetId ?? project.template.outputPresets[0]?.id);

  return (
    <section className="grid min-h-[calc(100vh-3.5rem)] gap-4 p-4 pb-28 lg:grid-cols-[280px_minmax(280px,1fr)_340px]">
      <aside className="space-y-4">
        <Card>
          <h1 className="font-semibold">{project.name}</h1>
          <p className="mt-1 text-sm text-muted-foreground">{project.template.name}</p>
          <div className="mt-3 flex gap-2"><Badge>{project.status}</Badge><Badge>{project.template.aspectRatio}</Badge></div>
          <p className="mt-3 text-xs text-muted-foreground">
            Save draft writes title and settings explicitly; sliders and fields stay local until saved or rendered.
          </p>
        </Card>
        <MediaUploader asset={project.media.image} kind="image" onUploadStateChange={onUploadStateChange} projectId={project.id} />
        <MediaUploader asset={project.media.audio} kind="audio" onUploadStateChange={onUploadStateChange} projectId={project.id} />
      </aside>
      <div className="flex items-center justify-center">
        <div className="relative aspect-[9/16] max-h-[72vh] w-full max-w-sm overflow-hidden rounded-lg border bg-muted">
          {project.media.image?.previewUrl ? (
            <img
              alt=""
              className={imageSettings.fit === "cover" ? "h-full w-full object-cover" : "h-full w-full object-contain"}
              src={project.media.image.previewUrl}
              style={{ objectPosition: imageSettings.position }}
            />
          ) : (
            <div className="flex h-full items-center justify-center px-6 text-center text-sm text-muted-foreground">Upload an image to preview Ocean Reveal.</div>
          )}
          {title ? <div className="absolute inset-x-4 bottom-16 rounded-md bg-background/70 p-3 text-center text-xl font-semibold">{title}</div> : null}
        </div>
      </div>
      <aside>
        <Card>
          <Tabs onValueChange={(value) => setActivePanel(value as typeof activePanel)} value={activePanel === "assets" ? "image" : activePanel}>
            <TabsList className="grid-cols-4">
              <TabsTrigger value="image">Image</TabsTrigger>
              <TabsTrigger value="text">Text</TabsTrigger>
              <TabsTrigger value="audio">Audio</TabsTrigger>
              <TabsTrigger value="output">Output</TabsTrigger>
            </TabsList>
            <TabsContent className="space-y-3" value="image">
              <h2 className="font-medium">Image settings</h2>
              <label className="text-sm">Fit<select className="mt-1 h-10 w-full rounded-md border bg-background px-2" onChange={(e) => setImageSettings({ ...imageSettings, fit: e.target.value as ImageSettings["fit"] })} value={imageSettings.fit}><option value="cover">Cover</option><option value="contain">Contain</option></select></label>
              <label className="text-sm">Position<select className="mt-1 h-10 w-full rounded-md border bg-background px-2" onChange={(e) => setImageSettings({ ...imageSettings, position: e.target.value as ImageSettings["position"] })} value={imageSettings.position}><option value="center">Center</option><option value="top">Top</option><option value="bottom">Bottom</option><option value="left">Left</option><option value="right">Right</option></select></label>
              <label className="text-sm">Zoom from<Input max="3" min="0.5" onChange={(e) => setImageSettings({ ...imageSettings, zoomFrom: Number(e.target.value) })} step="0.05" type="number" value={imageSettings.zoomFrom} /></label>
              <label className="text-sm">Zoom to<Input max="3" min="0.5" onChange={(e) => setImageSettings({ ...imageSettings, zoomTo: Number(e.target.value) })} step="0.05" type="number" value={imageSettings.zoomTo} /></label>
              <label className="text-sm">Fade in ms<Input min="0" onChange={(e) => setImageSettings({ ...imageSettings, fadeInMs: Number(e.target.value) })} step="50" type="number" value={imageSettings.fadeInMs} /></label>
              <label className="text-sm">Fade out ms<Input min="0" onChange={(e) => setImageSettings({ ...imageSettings, fadeOutMs: Number(e.target.value) })} step="50" type="number" value={imageSettings.fadeOutMs} /></label>
            </TabsContent>
            <TabsContent className="space-y-3" value="text">
              <h2 className="font-medium">Title</h2>
              <Textarea aria-describedby="title-count" maxLength={titleLimit} onChange={(event) => setTitle(event.target.value)} value={title} />
              <p className="text-xs text-muted-foreground" id="title-count">{title.length}/{titleLimit}</p>
            </TabsContent>
            <TabsContent className="space-y-3" value="audio">
              <h2 className="font-medium">Audio settings</h2>
              <label className="text-sm">Start ms<Input min="0" onChange={(e) => setAudioSettings({ ...audioSettings, startMs: Number(e.target.value) })} step="100" type="number" value={audioSettings.startMs} /></label>
              <label className="text-sm">Volume<Input max="2" min="0" onChange={(e) => setAudioSettings({ ...audioSettings, volume: Number(e.target.value) })} step="0.1" type="number" value={audioSettings.volume} /></label>
              <label className="text-sm">Fade in ms<Input min="0" onChange={(e) => setAudioSettings({ ...audioSettings, fadeInMs: Number(e.target.value) })} step="50" type="number" value={audioSettings.fadeInMs} /></label>
              <label className="text-sm">Fade out ms<Input min="0" onChange={(e) => setAudioSettings({ ...audioSettings, fadeOutMs: Number(e.target.value) })} step="50" type="number" value={audioSettings.fadeOutMs} /></label>
              <label className="flex items-center gap-2 text-sm"><input checked={audioSettings.normalize} onChange={(e) => setAudioSettings({ ...audioSettings, normalize: e.target.checked })} type="checkbox" />Normalize</label>
            </TabsContent>
            <TabsContent className="space-y-3" value="output">
              <h2 className="font-medium">Output preset</h2>
              <select className="h-10 w-full rounded-md border bg-background px-2" onChange={(e) => setOutputPresetId(e.target.value)} value={outputPresetId}>
                {project.template.outputPresets.map((preset) => <option key={preset.id} value={preset.id}>{preset.label}: {preset.width}x{preset.height} {preset.fps}fps MP4</option>)}
              </select>
            </TabsContent>
          </Tabs>
        </Card>
      </aside>
      <div className="fixed inset-x-0 bottom-14 flex items-center justify-between border-t bg-surface p-3 md:bottom-0 lg:left-[240px]">
        <span className="text-sm text-muted-foreground">{saveMutation.isSuccess && !hasUnsavedChanges ? "Draft saved" : hasUnsavedChanges ? "Unsaved changes" : "No changes"}</span>
        <div className="flex gap-2">
          <Button disabled={saveMutation.isPending} onClick={() => saveMutation.mutate()} variant="secondary"><Save className="h-4 w-4" />Save draft</Button>
          <Button disabled={!canRender} onClick={() => renderMutation.mutate()}><Video className="h-4 w-4" />Render video</Button>
        </div>
      </div>
      {saveMutation.error ?? renderMutation.error ? <div className="lg:col-span-3"><ApiErrorView error={(saveMutation.error ?? renderMutation.error) as Error} /></div> : null}
    </section>
  );
}
