import Image from "next/image";
import { DEFAULT_LANG, getDict, type Lang } from "@/lib/i18n";
import type { Project } from "@/lib/schema";
import { ProjectButtons } from "./ProjectButtons";
import { ProjectGallery } from "./ProjectGallery";

/**
 * Optional screenshot at the top of the card. The image sits outside any link so screen readers
 * still get its alt text. When the project has a live URL, a mouse-only link (not focusable,
 * hidden from assistive tech) covers the image; the Demo Langsung button stays the keyboard path.
 */
function ProjectShot({ project }: { project: Project }) {
  if (!project.image || !project.imageAlt) return null;
  return (
    <div
      data-project-shot
      data-linked={project.liveUrl ? "true" : undefined}
      className="project-shot relative aspect-[16/10] overflow-hidden border-b border-border bg-bg"
    >
      <Image
        src={project.image}
        alt={project.imageAlt}
        fill
        sizes="(min-width: 768px) 50vw, 100vw"
        loading="lazy"
        className="object-cover object-top"
      />
      {project.liveUrl && (
        <a
          href={project.liveUrl}
          target="_blank"
          rel="noopener noreferrer"
          tabIndex={-1}
          aria-hidden="true"
          className="absolute inset-0"
        />
      )}
    </div>
  );
}

/** What a visitor can open, in words (never color alone). Private keeps its amber chip. */
export function statusText(lang: Lang): Record<Project["status"], string> {
  const t = getDict(lang).project;
  return { live: t.statusLive, demo: t.statusDemo, repo: t.statusRepo, private: t.statusPrivate };
}
export const STATUS_TEXT = statusText(DEFAULT_LANG);

function StatusLabel({ status, lang }: { status: Project["status"]; lang: Lang }) {
  const text = statusText(lang);
  if (status === "private") {
    return (
      <span className="inline-flex self-start rounded border border-amber-border bg-amber-bg px-2 py-0.5 font-mono text-[12px] font-medium uppercase tracking-[0.08em] text-amber-text">
        {text.private}
      </span>
    );
  }
  const online = status === "live" || status === "demo";
  return (
    <span className="inline-flex items-center gap-2 self-start font-mono text-[12px] font-medium uppercase tracking-[0.08em] text-muted">
      <span aria-hidden="true" className={`h-2 w-2 rounded-full ${online ? "bg-accent" : "border border-muted"}`} />
      {text[status]}
    </span>
  );
}

/** Featured cards carry a screenshot and a larger title; compact cards are text only. */
export function ProjectCard({ project, lang = DEFAULT_LANG }: { project: Project; lang?: Lang }) {
  const t = getDict(lang).project;
  const featured = Boolean(project.image && project.imageAlt);
  return (
    <li
      data-variant={featured ? "featured" : "compact"}
      className="reveal card-lift flex flex-col overflow-hidden rounded-xl border border-border bg-surface shadow-card hover:border-accent-text/40"
    >
      {featured && project.gallery?.length ? <ProjectGallery project={project} lang={lang} /> : <ProjectShot project={project} />}
      <div className={`flex flex-1 flex-col ${featured ? "p-6" : "p-5"}`}>
        <StatusLabel status={project.status} lang={lang} />
        <h3 className={`mt-3 font-semibold tracking-[-0.01em] ${featured ? "text-xl" : "text-lg"}`}>{project.title}</h3>
        {project.role && (
          <p data-role className="mt-1 text-[15px] font-medium text-text">
            <span className="font-mono text-[12px] font-medium uppercase tracking-[0.08em] text-accent-text">{t.role}</span>{" "}
            {project.role}
          </p>
        )}
        <p lang={lang} className="mt-2 text-muted">{project.summary}</p>
        {project.stack.length > 0 && (
          <ul className="mt-4 flex flex-wrap gap-2" aria-label={t.stackAria}>
            {project.stack.map((s) => (
              <li key={s} className="rounded border border-border bg-bg px-2 py-0.5 font-mono text-[12px] text-muted">
                {s}
              </li>
            ))}
          </ul>
        )}
        <div className="mt-auto">
          <ProjectButtons project={project} lang={lang} />
        </div>
      </div>
    </li>
  );
}
