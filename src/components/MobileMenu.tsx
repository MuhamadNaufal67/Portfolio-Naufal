"use client";

import { useRef } from "react";

const link =
  "inline-flex h-11 items-center px-2 font-mono text-[12px] font-medium uppercase tracking-[0.08em] text-muted transition-colors hover:text-accent-text";

/**
 * Phone menu: a <details> disclosure, so it opens and works without JS. With JS it also closes
 * after a link is chosen, so it never sits over the section the page just scrolled to.
 */
export function MobileMenu({ items, label = "Menu" }: { items: { label: string; href: string }[]; label?: string }) {
  const ref = useRef<HTMLDetailsElement>(null);
  return (
    <details ref={ref} data-mobile-menu className="relative">
      <summary className={`${link} cursor-pointer list-none [&::-webkit-details-marker]:hidden`}>{label}</summary>
      <ul className="absolute right-0 top-12 min-w-48 rounded-xl border border-border bg-surface p-1.5 shadow-card">
        {items.map((i) => (
          <li key={i.href}>
            <a href={i.href} onClick={() => ref.current?.removeAttribute("open")} className={`${link} w-full rounded-lg px-3 hover:bg-bg`}>
              {i.label}
            </a>
          </li>
        ))}
      </ul>
    </details>
  );
}
