import { getCertificates, getExperience } from "@/lib/content";
import { DEFAULT_LANG, getDict, type Lang } from "@/lib/i18n";
import type { Project } from "@/lib/schema";
import { navItems, site } from "@/lib/site";
import { CvLink } from "./CvLink";
import { DecryptTerminal, type MachineLink } from "./DecryptTerminal";
import { Photo } from "./Photo";
import { Ticker, tickerItems } from "./Ticker";

/** Core stack from the owner's CV profile. */
export const CORE_STACK = ["Laravel", "Django", "Next.js", "PostgreSQL"] as const;

const cta =
  "inline-flex h-11 items-center rounded-lg border px-5 font-mono text-[13px] font-semibold uppercase tracking-[0.08em] transition-colors";

export function Hero({ projects, lang = DEFAULT_LANG }: { projects: Project[]; lang?: Lang }) {
  const t = getDict(lang);
  const certificates = getCertificates().length;
  /** Short keycap labels for the site's nav links, by the section each one opens. */
  const keyLabel: Record<string, string> = {
    "#work": t.keys.work,
    "#experience": t.keys.experience,
    "#certificates": t.keys.certificates,
    "#contact": t.keys.contact,
  };
  const links: MachineLink[] = navItems(getExperience().length > 0, certificates > 0, lang).map((i) => ({
    label: keyLabel[i.href] ?? i.label,
    href: i.href,
  }));
  const ticker = tickerItems({ stack: CORE_STACK, projects: projects.length, certificates }, lang);

  return (
    <section id="top" aria-labelledby="hero-title" className="hero-backdrop">
      <div className="mx-auto grid max-w-[1120px] gap-10 px-5 pb-12 pt-12 md:pb-16 md:pt-16 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:items-center lg:gap-14">
        <div>
          {/* Availability first, then who: a small badge above the greeting. */}
          <p className="inline-flex items-center gap-2 rounded-full border border-border bg-surface px-3 py-1 font-mono text-[12px] font-medium uppercase tracking-[0.08em] text-accent-text">
            <span aria-hidden="true" className="h-2 w-2 rounded-full bg-accent" />
            {t.hero.badge}
          </p>

          <h1 id="hero-title" className="mt-6 text-[clamp(2.75rem,6vw,4.5rem)] font-bold leading-[0.98] tracking-[-0.03em]">
            {t.hero.hello}
            <br />
            <span className="font-serif text-[1.18em] font-normal italic leading-[0.95] tracking-[-0.01em] text-accent-text">
              {t.hero.name}
            </span>
          </h1>
          <p className="mt-6 max-w-[520px] text-[17px] leading-relaxed text-muted">
            {t.hero.intro}
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            <a href="#work" className={`${cta} border-accent bg-accent text-on-accent hover:brightness-95`}>
              {t.hero.viewWork}
            </a>
            <a
              href="#contact"
              className={`${cta} border-border bg-surface text-text hover:border-accent-text/50 hover:text-accent-text`}
            >
              {t.hero.contact}
            </a>
            <CvLink lang={lang} className={`${cta} border-border bg-surface text-text hover:border-accent-text/50 hover:text-accent-text`} />
          </div>

          {/* Who, in one line: portrait, full name and role, then the core stack. */}
          <div className="mt-10 flex items-center gap-4 border-t border-border pt-6">
            <Photo alt={t.cv.photoAlt} />
            <div className="min-w-0">
              <p className="font-semibold leading-tight">{site.name}</p>
              <p className="mt-0.5 text-[14px] text-muted">{t.hero.role}</p>
            </div>
          </div>
          <ul aria-label={t.hero.stackAria} className="mt-5 flex flex-wrap gap-2">
            {CORE_STACK.map((s) => (
              <li key={s} className="rounded-full border border-border bg-surface px-3 py-1 font-mono text-[12px] text-text">
                {s}
              </li>
            ))}
          </ul>
        </div>

        {projects.length > 0 && (
          <div className="min-w-0">
            <DecryptTerminal
              projects={projects}
              links={links}
              greeting={{ title: t.hero.greetingTitle, line: t.hero.greetingLine }}
            />
          </div>
        )}
      </div>
      <Ticker items={ticker} />
    </section>
  );
}
