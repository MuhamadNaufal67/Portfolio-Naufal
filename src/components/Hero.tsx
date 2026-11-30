import type { Project } from "@/lib/schema";
import { site } from "@/lib/site";
import { CvLink } from "./CvLink";
import { DecryptTerminal } from "./DecryptTerminal";
import { Photo } from "./Photo";

/** Core stack from the owner's CV profile. */
export const CORE_STACK = ["Laravel", "Django", "Next.js", "PostgreSQL"] as const;

const cta =
  "inline-flex h-11 items-center rounded-lg border px-5 font-mono text-[13px] font-semibold uppercase tracking-[0.08em] transition-colors";

export function Hero({ projects }: { projects: Project[] }) {
  return (
    <section id="top" aria-labelledby="hero-title" className="hero-backdrop">
      <div className="mx-auto grid max-w-[1120px] gap-10 px-5 pb-12 pt-12 md:pb-16 md:pt-16 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:items-center lg:gap-14">
        <div>
          {/* Identity: who this is, before the greeting. */}
          <div className="flex items-center gap-4">
            <Photo />
            <div className="min-w-0">
              <p className="font-semibold leading-tight">{site.name}</p>
              <p className="mt-0.5 text-[14px] text-muted">Lab assistant · IS Security</p>
            </div>
          </div>

          <p className="mt-8 inline-flex items-center gap-2 rounded-full border border-border bg-surface px-3 py-1 font-mono text-[12px] font-medium text-accent-text shadow-card">
            <span aria-hidden="true" className="h-2 w-2 rounded-full bg-accent" />
            Open to internships
          </p>

          <h1 id="hero-title" className="mt-5 text-[clamp(2.5rem,5.5vw,4rem)] font-bold leading-[1.02] tracking-[-0.03em]">
            Hi, I&apos;m Naufal.
          </h1>
          <p className="mt-5 max-w-[560px] text-[17px] leading-relaxed text-muted">
            Information Systems student at Telkom University Jakarta and lab assistant for Information Systems Security.
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            <a href="#work" className={`${cta} border-accent bg-accent text-on-accent hover:brightness-95`}>
              View work
            </a>
            <a
              href="#contact"
              className={`${cta} border-border bg-surface text-text shadow-card hover:border-accent-text/40 hover:text-accent-text`}
            >
              Contact
            </a>
            <CvLink
              className={`${cta} border-border bg-surface text-text shadow-card hover:border-accent-text/40 hover:text-accent-text`}
            />
          </div>

          <div className="mt-8 border-t border-border pt-5">
            <p aria-hidden="true" className="font-mono text-[12px] uppercase tracking-[0.08em] text-muted">
              Core stack
            </p>
            <ul aria-label="Core stack" className="mt-3 flex flex-wrap gap-2">
              {CORE_STACK.map((s) => (
                <li key={s} className="rounded-full border border-border bg-surface px-3 py-1 font-mono text-[12px] text-text">
                  {s}
                </li>
              ))}
            </ul>
          </div>
        </div>

        {projects.length > 0 && (
          <div className="min-w-0">
            <DecryptTerminal projects={projects} />
          </div>
        )}
      </div>
    </section>
  );
}
