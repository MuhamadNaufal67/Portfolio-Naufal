import { homePath, LANGS, LOCALE, getDict, type Lang } from "@/lib/i18n";

/**
 * Language links in the header: plain anchors to "/" and "/en", so they work without JS and
 * search engines can follow them. The current language is marked with aria-current.
 */
export function LanguageSwitch({ lang }: { lang: Lang }) {
  const t = getDict(lang).lang;
  return (
    <ul aria-label={t.aria} data-lang-switch className="flex items-center rounded-lg border border-border">
      {LANGS.map((l) => {
        const current = l === lang;
        return (
          <li key={l}>
            <a
              href={homePath(l)}
              lang={l}
              hrefLang={l}
              aria-current={current ? "true" : undefined}
              aria-label={current ? LOCALE[l].name : `${t.switchTo} ${LOCALE[l].name}`}
              className={`inline-flex h-11 min-w-11 items-center justify-center rounded-md px-2 font-mono text-[12px] font-medium uppercase tracking-[0.08em] transition-colors ${
                current ? "bg-accent text-on-accent" : "text-muted hover:text-accent-text"
              }`}
            >
              {LOCALE[l].short}
            </a>
          </li>
        );
      })}
    </ul>
  );
}
