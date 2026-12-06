import type { ReactNode } from "react";

/**
 * Page section with a numbered eyebrow ("01 / work"). The number comes from a CSS counter,
 * so sections that render nothing (no experience yet, no certificates yet) are not counted.
 * The eyebrow is decorative; the h2 carries the name for assistive tech.
 */
export function Section({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="mx-auto max-w-[1120px] px-5 py-10 md:py-16">
      <div aria-hidden="true" className="reveal flex items-center gap-3 font-mono text-[12px] font-medium tracking-[0.08em] text-accent-text">
        <span className="section-num whitespace-nowrap">/ {title.toLowerCase()}</span>
        <span className="section-rule h-px flex-1 bg-border" />
      </div>
      <h2 id={`${id}-title`} className="reveal mt-4 text-[clamp(1.75rem,3vw,2.25rem)] font-semibold leading-[1.15] tracking-[-0.01em]">
        {title}
      </h2>
      <div className="mt-8">{children}</div>
    </section>
  );
}
