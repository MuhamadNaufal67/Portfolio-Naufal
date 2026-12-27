import { DEFAULT_LANG, getDict, type Lang } from "@/lib/i18n";
import { projectButtons, type Project } from "@/lib/schema";

const base =
  "ext-link inline-flex min-h-11 items-center rounded-md border px-3 py-1.5 font-mono pointer-fine:min-h-9 text-[12px] font-medium uppercase tracking-[0.08em] transition-colors";

const tones = {
  /** On the light page (Work cards). */
  page: "border-border bg-surface text-text hover:border-accent-text/40 hover:text-accent-text",
  /** Inside the dark terminal panel. */
  terminal: "border-term-border text-term-text hover:border-term-accent/40 hover:text-term-accent",
} as const;

export function ProjectButtons({
  project,
  tone = "page",
  lang = DEFAULT_LANG,
}: {
  project: Pick<Project, "status" | "liveUrl" | "repoUrl">;
  tone?: keyof typeof tones;
  lang?: Lang;
}) {
  const t = getDict(lang).project;
  const names = { "Demo Langsung": t.demo, Repo: t.repo } as const;
  const buttons = projectButtons(project);
  if (buttons.length === 0) return null;
  return (
    <div className="mt-4 flex flex-wrap gap-2">
      {buttons.map((b) => (
        <a key={b.label} href={b.href} target="_blank" rel="noopener noreferrer" className={`${base} ${tones[tone]}`}>
          {names[b.label]}
        </a>
      ))}
    </div>
  );
}
