import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { TemplateCard } from "@/features/templates/template-card";

vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn() }) }));

describe("TemplateCard", () => {
  it("renders template metadata", () => {
    render(
      <QueryClientProvider client={new QueryClient()}>
        <TemplateCard template={{ slug: "ocean-reveal", name: "Ocean Reveal", description: "Reveal", durationMs: 12000, aspectRatio: "9:16", engine: "ffmpeg", outputPresets: [], slots: [] }} />
      </QueryClientProvider>
    );
    expect(screen.getByText("Ocean Reveal")).toBeInTheDocument();
    expect(screen.getByText("9:16")).toBeInTheDocument();
  });
});
