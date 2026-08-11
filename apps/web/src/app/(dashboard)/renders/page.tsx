import { RenderList } from "@/features/renders/render-list";

export default function RendersPage() {
  return (
    <section className="space-y-5 p-6">
      <h1 className="text-2xl font-semibold">Renders</h1>
      <RenderList />
    </section>
  );
}
