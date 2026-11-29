import { projectButtons, type Project } from "@/lib/schema";

const btn =
  "inline-flex items-center rounded-md border border-border px-3 py-1.5 font-mono text-[12px] font-medium uppercase tracking-[0.08em] transition-colors hover:border-accent/40 hover:text-accent";

export function ProjectButtons({ project }: { project: Pick<Project, "status" | "liveUrl" | "repoUrl"> }) {
  const buttons = projectButtons(project);
  if (buttons.length === 0) return null;
  return (
    <div className="mt-4 flex flex-wrap gap-2">
      {buttons.map((b) => (
        <a key={b.label} href={b.href} target="_blank" rel="noopener noreferrer" className={btn}>
          {b.label}
        </a>
      ))}
    </div>
  );
}
