import { DEFAULT_LANG, getDict, homePath, type Lang } from "@/lib/i18n";

const button =
  "inline-flex h-11 items-center rounded-lg border px-5 font-mono text-[13px] font-semibold uppercase tracking-[0.08em] transition-colors";

/** 404 in the site's own language: a small terminal that "fails", then a way home. */
export default function NotFoundPage({ lang = DEFAULT_LANG }: { lang?: Lang }) {
  const t = getDict(lang).notFound;
  const home = homePath(lang);
  return (
    <div className="hero-backdrop min-h-dvh">
      <header className="border-b border-border bg-surface/85">
        <div className="mx-auto flex h-16 max-w-[1120px] items-center px-5">
          <a href={home} className="-ml-1 inline-flex h-11 items-center px-1 text-[15px] font-semibold whitespace-nowrap">
            Muhamad Naufal Nazih
          </a>
        </div>
      </header>
      <main className="mx-auto max-w-[720px] px-5 py-16 md:py-24">
        <div aria-hidden="true" className="terminal overflow-hidden rounded-2xl border border-term-border bg-term-bg font-mono text-[14px]">
          <div className="flex h-10 items-center gap-2 border-b border-term-border px-4">
            <span className="h-2.5 w-2.5 rounded-full bg-term-border" />
            <span className="h-2.5 w-2.5 rounded-full bg-term-border" />
            <span className="h-2.5 w-2.5 rounded-full bg-term-border" />
            <span className="ml-2 text-[12px] text-term-muted">naufal@portfolio ~</span>
          </div>
          <div className="space-y-2 px-5 py-6 sm:px-7">
            <p className="text-term-text">
              <span className="text-term-muted">$</span> {t.open}
            </p>
            <p className="text-term-amber">{t.error}</p>
            <p className="text-term-text">
              <span className="text-term-muted">$</span> <span className="cursor" />
            </p>
          </div>
        </div>

        <h1 className="mt-10 text-[clamp(2rem,5vw,3rem)] font-bold leading-tight tracking-[-0.02em]">{t.title}</h1>
        <p className="mt-3 max-w-[520px] text-muted">{t.body}</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <a href={home} className={`${button} border-accent bg-accent text-on-accent hover:brightness-95`}>
            {t.home}
          </a>
          <a
            href={`${home === "/" ? "" : home}/#work`.replace("//", "/")}
            className={`${button} border-border bg-surface text-text shadow-card hover:border-accent-text/40 hover:text-accent-text`}
          >
            {t.work}
          </a>
        </div>
      </main>
    </div>
  );
}
