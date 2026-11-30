import type { Metadata } from "next";

export const metadata: Metadata = { title: "Page not found — Muhamad Naufal Nazih" };

const button =
  "inline-flex h-11 items-center rounded-lg border px-5 font-mono text-[13px] font-semibold uppercase tracking-[0.08em] transition-colors";

/** 404 in the site's own language: a small terminal that "fails", then a way home. */
export default function NotFound() {
  return (
    <div className="hero-backdrop min-h-dvh">
      <header className="border-b border-border bg-surface/85">
        <div className="mx-auto flex h-16 max-w-[1120px] items-center px-5">
          <a href="/" className="-ml-1 inline-flex h-11 items-center px-1 font-mono text-[15px] font-semibold">
            naufal<span className="text-accent-text">.</span>dev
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
              <span className="text-term-muted">$</span> open ./this-page
            </p>
            <p className="text-term-amber">error 404: no such page</p>
            <p className="text-term-text">
              <span className="text-term-muted">$</span> <span className="cursor" />
            </p>
          </div>
        </div>

        <h1 className="mt-10 text-[clamp(2rem,5vw,3rem)] font-bold leading-tight tracking-[-0.02em]">Page not found</h1>
        <p className="mt-3 max-w-[520px] text-muted">The page you are looking for does not exist or has moved.</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <a href="/" className={`${button} border-accent bg-accent text-on-accent hover:brightness-95`}>
            Back to portfolio
          </a>
          <a
            href="/#work"
            className={`${button} border-border bg-surface text-text shadow-card hover:border-accent-text/40 hover:text-accent-text`}
          >
            View work
          </a>
        </div>
      </main>
    </div>
  );
}
