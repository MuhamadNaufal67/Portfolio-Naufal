import { navItems } from "@/lib/site";

export function Header({ hasExperience, hasCertificates }: { hasExperience: boolean; hasCertificates: boolean }) {
  const items = navItems(hasExperience, hasCertificates);
  return (
    <header className="sticky top-0 z-10 border-b border-border bg-bg/90 backdrop-blur">
      <div className="mx-auto flex h-14 max-w-[1120px] items-center justify-between px-5">
        <a href="#top" className="font-mono text-[14px] font-medium">naufal<span className="text-accent">.</span>dev</a>
        <nav aria-label="Primary">
          <ul className="flex gap-5 font-mono text-[12px] uppercase tracking-[0.08em] text-muted">
            {items.map((i) => (
              <li key={i.href}>
                <a href={i.href} className="transition-colors hover:text-accent">{i.label}</a>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </header>
  );
}
