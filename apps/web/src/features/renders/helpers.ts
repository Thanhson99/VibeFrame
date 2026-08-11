import { Render, RenderStatus } from "@/features/renders/types";

export function isTerminalRenderStatus(status: RenderStatus) {
  return ["completed", "failed", "cancelled"].includes(status);
}

export function renderStatusLabel(status: RenderStatus) {
  const labels: Record<RenderStatus, string> = {
    queued: "Queued",
    preparing: "Preparing",
    rendering: "Rendering",
    uploading: "Uploading",
    completed: "Completed",
    failed: "Failed",
    cancelled: "Cancelled"
  };
  return labels[status];
}

export function canSubmitRender(input: { hasProject: boolean; isUploading: boolean; hasRequiredImage: boolean; isSubmitting: boolean; activeRender?: Render }) {
  if (!input.hasProject || input.isUploading || !input.hasRequiredImage || input.isSubmitting) {
    return false;
  }
  return input.activeRender ? isTerminalRenderStatus(input.activeRender.status) : true;
}
