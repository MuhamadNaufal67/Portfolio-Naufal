import { DEFAULT_LANG, getDict, type Lang } from "@/lib/i18n";
import type { Project } from "@/lib/schema";
import { ProjectCard } from "./ProjectCard";
import { Section } from "./Section";

/**
 * Projects with a screenshot are featured in a two-column row; the rest follow as compact cards.
 * Both lists keep the content order. Everything is server-rendered, so the list works without JS.
 */
export function Work({ projects, lang = DEFAULT_LANG }: { projects: Project[]; lang?: Lang }) {
  const t = getDict(lang).sections;
  const featured = projects.filter((p) => p.image && p.imageAlt);
  const more = projects.filter((p) => !(p.image && p.imageAlt));
  return (
    <Section id="work" title={t.work}>
      {featured.length > 0 && (
        <ul aria-label={t.featured} className="grid gap-5 md:grid-cols-2">
          {featured.map((p) => (
            <ProjectCard key={p.slug} project={p} lang={lang} />
          ))}
        </ul>
      )}
      {more.length > 0 && (
        <div className={featured.length > 0 ? "mt-12" : undefined}>
          {featured.length > 0 && (
            <p aria-hidden="true" className="reveal mb-4 font-mono text-[12px] font-medium uppercase tracking-[0.08em] text-muted">
              {t.more}
            </p>
          )}
          <ul aria-label={featured.length > 0 ? t.more : t.work} className="grid gap-4 md:grid-cols-3">
            {more.map((p) => (
              <ProjectCard key={p.slug} project={p} lang={lang} />
            ))}
          </ul>
        </div>
      )}
    </Section>
  );
}
