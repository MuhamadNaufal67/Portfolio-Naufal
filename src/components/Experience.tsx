import { DEFAULT_LANG, getDict, type Lang } from "@/lib/i18n";
import type { Certificate, Experience as Entry } from "@/lib/schema";
import { Section } from "./Section";

export function Experience({ entries, certificates, lang = DEFAULT_LANG }: { entries: Entry[]; certificates: Certificate[]; lang?: Lang }) {
  if (entries.length === 0) return null;
  const t = getDict(lang);
  return (
    <Section id="experience" title={t.sections.experience}>
      <ol className="space-y-4">
        {entries.map((e) => (
          <li key={e.slug} className="rounded-xl border border-border bg-surface p-5 shadow-card">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h3 className="text-lg font-semibold">{e.role}</h3>
              <span className="font-mono text-[12px] uppercase tracking-[0.08em] text-muted">{e.period}</span>
            </div>
            <p className="text-muted">{e.org}</p>
            <p className="mt-2">{e.summary}</p>
            {e.highlights && e.highlights.length > 0 && (
              <ul className="mt-3 list-disc space-y-1.5 pl-5 text-[15px] text-muted marker:text-accent-text">
                {e.highlights.map((h) => (
                  <li key={h}>{h}</li>
                ))}
              </ul>
            )}
            {e.certificate && certificates.some((c) => c.slug === e.certificate) && (
              <a href="#certificates" className="mt-3 inline-block font-mono text-[12px] uppercase tracking-[0.08em] text-accent-text underline-offset-4 hover:underline">
                {t.experience.viewCertificate}
              </a>
            )}
          </li>
        ))}
      </ol>
    </Section>
  );
}
