import { navItems } from "@/lib/site";

const link =
  "inline-flex h-11 items-center px-2 font-mono text-[12px] font-medium uppercase tracking-[0.08em] text-muted transition-colors hover:text-accent-text";

/**
 * Every link is at least 44px tall for touch. Contact doubles as the header's call to action.
 * With more than one other link (once Experience or Certificates exist), phones get a small
 * no-JS disclosure menu instead of a row that would not fit.
 */
export function Header({ hasExperience, hasCertificates }: { hasExperience: boolean; hasCertificates: boolean }) {
  const items = navItems(hasExperience, hasCertificates);
  const contact = items.find((i) => i.href === "#contact");
  const others = items.filter((i) => i.href !== "#contact");
  const collapse = others.length > 1;

  return (
    <header className="sticky top-0 z-10 border-b border-border bg-surface/85 backdrop-blur">
      <span aria-hidden="true" className="scroll-progress" />
      <div className="mx-auto flex h-16 max-w-[1120px] items-center justify-between gap-3 px-5">
        <a href="#top" className="-ml-1 inline-flex h-11 items-center px-1 font-mono text-[15px] font-semibold">
          naufal<span className="text-accent-text">.</span>dev
        </a>
        <nav aria-label="Primary">
          <ul className="flex items-center gap-1 sm:gap-3">
            {others.map((i) => (
              <li key={i.href} className={collapse ? "hidden sm:block" : undefined}>
                <a href={i.href} className={link}>
                  {i.label}
                </a>
              </li>
            ))}
            {collapse && (
              <li className="sm:hidden">
                <details data-mobile-menu className="relative">
                  <summary className={`${link} cursor-pointer list-none [&::-webkit-details-marker]:hidden`}>Menu</summary>
                  <ul className="absolute right-0 top-12 min-w-48 rounded-xl border border-border bg-surface p-1.5 shadow-card">
                    {others.map((i) => (
                      <li key={i.href}>
                        <a href={i.href} className={`${link} w-full rounded-lg px-3 hover:bg-bg`}>
                          {i.label}
                        </a>
                      </li>
                    ))}
                  </ul>
                </details>
              </li>
            )}
            {contact && (
              <li>
                <a
                  href={contact.href}
                  className="ml-1 inline-flex h-11 items-center rounded-lg border border-accent bg-accent px-4 font-mono text-[12px] font-medium uppercase tracking-[0.08em] text-on-accent transition hover:brightness-95"
                >
                  {contact.label}
                </a>
              </li>
            )}
          </ul>
        </nav>
      </div>
    </header>
  );
}
