import Image from "next/image";
import type { Certificate } from "@/lib/schema";
import { Section } from "./Section";

function monthYear(issued: string): string {
  const [y, m] = issued.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, 1)).toLocaleDateString("en-US", { month: "long", year: "numeric", timeZone: "UTC" });
}

export function Certificates({ entries }: { entries: Certificate[] }) {
  if (entries.length === 0) return null;
  return (
    <Section id="certificates" title="Certificates">
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {entries.map((c) => (
          <li key={c.slug} className="overflow-hidden rounded-xl border border-border bg-surface transition-colors hover:border-accent/40">
            <Image src={c.image} alt={c.title} width={640} height={452} className="h-auto w-full" />
            <div className="p-4">
              <h3 className="font-semibold">{c.title}</h3>
              <p className="text-muted">
                {c.issuer} · {monthYear(c.issued)}
              </p>
              {c.pdf && (
                <a href={c.pdf} download className="mt-2 inline-block font-mono text-[12px] uppercase tracking-[0.08em] text-accent underline-offset-4 hover:underline">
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
