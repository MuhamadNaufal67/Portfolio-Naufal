import { DEFAULT_LANG, getDict, type Lang } from "@/lib/i18n";

/**
 * Strip under the hero that scrolls a few facts across. Every item comes from data already on the
 * page (availability, core stack, counts of projects and certificates), never from invented numbers.
 * Screen readers get one static sentence; the moving track is decorative and hidden from them.
 * The track holds four copies (two per half) so the loop stays seamless even on very wide screens;
 * with reduced motion only the first copy shows, standing still.
 */
export function tickerItems(input: { stack: readonly string[]; projects: number; certificates: number }, lang: Lang = DEFAULT_LANG): string[] {
  const t = getDict(lang).ticker;
  const count = (n: number, word: string) => `${n} ${word}`;
  return [
    t.open,
    ...input.stack,
    ...(input.projects > 0 ? [count(input.projects, t.projects)] : []),
    ...(input.certificates > 0 ? [count(input.certificates, t.certificates)] : []),
  ];
}

export function Ticker({ items }: { items: string[] }) {
  if (items.length === 0) return null;
  const row = (copy: number) => (
    <ul key={copy} className="ticker-row" aria-hidden="true" data-copy={copy}>
      {items.map((item, i) => (
        <li key={i} className="ticker-item">
          <span className="ticker-star">✦</span>
          {item}
        </li>
      ))}
    </ul>
  );
  return (
    <div data-ticker className="ticker">
      <p className="sr-only">{items.join(", ")}.</p>
      <div className="ticker-track">
        {[1, 2, 3, 4].map(row)}
      </div>
    </div>
  );
}
