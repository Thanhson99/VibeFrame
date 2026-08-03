export type RenderStatus = "queued" | "preparing" | "rendering" | "uploading" | "completed" | "failed" | "cancelled";

export interface Render {
  id: string;
  projectId: string;
  projectName: string;
  templateName: string;
  status: RenderStatus;
  progress: number;
  stage?: string;
  createdAt: string;
  completedAt?: string;
  durationMs?: number;
  outputSizeBytes?: number;
  outputUrl?: string;
  downloadUrl?: string;
  errorCode?: string;
  errorMessage?: string;
  canCancel?: boolean;
  canRetry?: boolean;
}
