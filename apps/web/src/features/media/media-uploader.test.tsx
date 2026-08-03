import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { MediaUploader } from "@/features/media/media-uploader";

vi.mock("@/features/media/api", () => ({ uploadMedia: vi.fn() }));
vi.mock("@/features/projects/api", () => ({ assignMedia: vi.fn() }));

function renderUploader() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } });
  return render(
    <QueryClientProvider client={client}>
      <MediaUploader kind="image" projectId="project-1" />
    </QueryClientProvider>
  );
}

describe("MediaUploader", () => {
  it("shows an invalid file type error", async () => {
    renderUploader();
    const file = new File(["text"], "notes.txt", { type: "text/plain" });

    await userEvent.upload(screen.getByLabelText(/upload image/i), file, { applyAccept: false });

    expect(screen.getByText("Unsupported image type.")).toBeInTheDocument();
  });

  it("shows an oversized image error", async () => {
    renderUploader();
    const file = new File([new Uint8Array(26 * 1024 * 1024)], "large.png", { type: "image/png" });

    await userEvent.upload(screen.getByLabelText(/upload image/i), file);

    expect(screen.getByText("Image must be 25MB or smaller.")).toBeInTheDocument();
  });
});
