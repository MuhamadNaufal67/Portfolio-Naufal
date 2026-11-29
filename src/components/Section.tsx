import type { ReactNode } from "react";

export function Section({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="mx-auto max-w-[1120px] px-5 py-16 md:py-24">
      <h2 id={`${id}-title`} className="text-[28px] font-semibold leading-[1.2]">
        {title}
      </h2>
      <div className="mt-8">{children}</div>
    </section>
  );
}
