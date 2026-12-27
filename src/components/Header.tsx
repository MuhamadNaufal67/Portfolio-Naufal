import { DEFAULT_LANG, getDict, type Lang } from "@/lib/i18n";
import { navItems } from "@/lib/site";
import { LanguageSwitch } from "./LanguageSwitch";
import { MobileMenu } from "./MobileMenu";

const link =
  "inline-flex h-11 items-center px-2 font-mono text-[12px] font-medium uppercase tracking-[0.08em] text-muted transition-colors hover:text-accent-text";

/**
 * Every link is at least 44px tall for touch.
 * - From sm up: the links in a row, with Contact as the header's call to action.
 * - On phones: the full name and one "Menu" (every link, Contact included), so the row always
 *   fits the narrowest screens. The hero keeps its own big Contact button.
 */
export function Header({
  hasExperience,
  hasCertificates,
  lang = DEFAULT_LANG,
}: {
  hasExperience: boolean;
  hasCertificates: boolean;
  lang?: Lang;
}) {
  const t = getDict(lang);
  const items = navItems(hasExperience, hasCertificates, lang);
  const contact = items.find((i) => i.href === "#contact");
  const others = items.filter((i) => i.href !== "#contact");

  return (
    <header className="sticky top-0 z-10 border-b border-border bg-surface/85 backdrop-blur">
      <span aria-hidden="true" className="scroll-progress" />
      <div className="mx-auto flex h-16 max-w-[1120px] items-center justify-between gap-3 px-5">
        <a href="#top" className="-ml-1 inline-flex h-11 min-w-0 items-center px-1 text-[15px] font-semibold">
          <span className="truncate">Muhamad Naufal Nazih</span>
        </a>
        <nav aria-label={t.nav.aria} className="shrink-0">
          <ul className="flex items-center gap-3">
            {others.map((i) => (
              <li key={i.href} className="hidden sm:block">
                <a href={i.href} className={link}>
                  {i.label}
                </a>
              </li>
            ))}
            {contact && (
              <li className="hidden sm:block">
                <a
                  href={contact.href}
                  className="ml-1 inline-flex h-11 items-center rounded-lg border border-accent bg-accent px-4 font-mono text-[12px] font-medium uppercase tracking-[0.08em] text-on-accent transition hover:brightness-95"
                >
                  {contact.label}
                </a>
              </li>
            )}
            <li>
              <LanguageSwitch lang={lang} />
            </li>
            <li className="sm:hidden">
              <MobileMenu items={items} label={t.nav.menu} />
            </li>
          </ul>
        </nav>
      </div>
    </header>
  );
}
