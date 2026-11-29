import type { Project } from "@/lib/schema";
import { ProjectButtons } from "./ProjectButtons";

export function ProjectCard({ project }: { project: Project }) {
  return (
    <li className="flex flex-col rounded-xl border border-border bg-surface p-5 transition-colors hover:border-accent/40">
      <div className="flex items-start justify-between gap-3">
        <h3 className="text-lg font-semibold">{project.title}</h3>
        {project.status === "private" && (
          <span className="shrink-0 rounded border border-amber/40 px-2 py-0.5 font-mono text-[12px] uppercase tracking-[0.08em] text-amber">
            Private
          </span>
        )}
      </div>
      <p className="mt-2 text-muted">{project.summary}</p>
      {project.stack.length > 0 && (
        <ul className="mt-4 flex flex-wrap gap-2" aria-label="Tech stack">
          {project.stack.map((s) => (
            <li key={s} className="rounded border border-border px-2 py-0.5 font-mono text-[12px] text-muted">
              {s}
            </li>
          ))}
        </ul>
      )}
      <ProjectButtons project={project} />
    </li>
  );
}
