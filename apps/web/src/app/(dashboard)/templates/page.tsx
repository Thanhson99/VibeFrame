import { TemplateGallery } from "@/features/templates/template-gallery";

export default function TemplatesPage() {
  return (
    <section className="space-y-5 p-6">
      <div>
        <h1 className="text-2xl font-semibold">Templates</h1>
        <p className="text-sm text-muted-foreground">Choose a template to create a project.</p>
      </div>
      <TemplateGallery />
    </section>
  );
}
