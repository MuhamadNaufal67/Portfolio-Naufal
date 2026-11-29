import type { Project } from "@/lib/schema";
import { ProjectCard } from "./ProjectCard";
import { Section } from "./Section";

export function Work({ projects }: { projects: Project[] }) {
  return (
    <Section id="work" title="Work">
      <ul className="grid gap-4 md:grid-cols-2">
        {projects.map((p) => (
          <ProjectCard key={p.slug} project={p} />
        ))}
      </ul>
    </Section>
  );
}
