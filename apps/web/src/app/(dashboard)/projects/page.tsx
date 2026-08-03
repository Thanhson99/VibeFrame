import { ProjectList } from "@/features/projects/project-list";

export default function ProjectsPage() {
  return (
    <section className="space-y-5 p-6">
      <h1 className="text-2xl font-semibold">Projects</h1>
      <ProjectList />
    </section>
  );
}
