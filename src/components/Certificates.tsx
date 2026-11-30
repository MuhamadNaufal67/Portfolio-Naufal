import Image from "next/image";
import type { Certificate } from "@/lib/schema";
import { Section } from "./Section";

function monthYear(issued: string): string {
  const [y, m] = issued.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, 1)).toLocaleDateString("en-US", { month: "long", year: "numeric", timeZone: "UTC" });
}

/**
 * Every certificate sits in the same 1280:905 frame (the common A4-landscape export) with
 * object-contain: a slightly taller scan keeps its whole page, nothing is cropped or stretched,
 * and titles line up across a row. Cards flow in a centred flex wrap, so a short last row
 * (7 cards = 3 + 3 + 1) sits in the middle instead of hanging on the left.
 */
export function Certificates({ entries }: { entries: Certificate[] }) {
  if (entries.length === 0) return null;
  return (
    <Section id="certificates" title="Certificates">
      <ul className="flex flex-wrap justify-center gap-4">
        {entries.map((c) => (
          <li
            key={c.slug}
            data-certificate
            className="reveal card-lift flex w-full flex-col overflow-hidden rounded-xl border border-border bg-surface shadow-card hover:border-accent-text/40 sm:w-[calc((100%-1rem)/2)] lg:w-[calc((100%-2rem)/3)]"
          >
            <div className="relative aspect-[1280/905] border-b border-border bg-surface">
              <Image
                src={c.image}
                alt={c.title}
                fill
                sizes="(min-width: 1024px) 352px, (min-width: 640px) 50vw, 100vw"
                className="object-contain"
              />
            </div>
            <div className="flex flex-1 flex-col p-4 sm:p-5">
              <h3 className="font-semibold leading-snug">{c.title}</h3>
              <p className="mt-1 text-[15px] text-muted">
                {c.issuer} · {monthYear(c.issued)}
              </p>
              {c.pdf && (
                <a
                  href={c.pdf}
                  download
                  className="mt-auto inline-flex min-h-11 items-center pt-2 font-mono text-[12px] uppercase tracking-[0.08em] text-accent-text underline-offset-4 hover:underline"
                >
                  Download PDF
                </a>
              )}
            </div>
          </li>
        ))}
      </ul>
    </Section>
  );
}
