import { DEFAULT_LANG, getDict, type Lang } from "@/lib/i18n";
import type { Certificate } from "@/lib/schema";
import { CertificateCard } from "./CertificateCard";
import { CertificateGroupCard } from "./CertificateGroupCard";
import { Section } from "./Section";

type Item = { kind: "single"; cert: Certificate } | { kind: "group"; name: string; certs: Certificate[] };

/** Certificates that share a `group` collapse into one item, placed where the group's newest member sits. */
export function groupCertificates(entries: Certificate[]): Item[] {
  const items: Item[] = [];
  const groups = new Map<string, Extract<Item, { kind: "group" }>>();
  for (const cert of entries) {
    if (!cert.group) {
      items.push({ kind: "single", cert });
      continue;
    }
    const existing = groups.get(cert.group);
    if (existing) {
      existing.certs.push(cert);
    } else {
      const item = { kind: "group" as const, name: cert.group, certs: [cert] };
      groups.set(cert.group, item);
      items.push(item);
    }
  }
  return items;
}

/**
 * Every certificate sits in the same 1280:905 frame (the common A4-landscape export) with
 * object-contain: a slightly taller scan keeps its whole page, nothing is cropped or stretched,
 * and titles line up across a row. Cards flow in a centred flex wrap, so a short last row
 * sits in the middle instead of hanging on the left. Opening a card shows its details dialog;
 * certificates of one training series are folded into a single card that lists each of them.
 */
export function Certificates({ entries, lang = DEFAULT_LANG }: { entries: Certificate[]; lang?: Lang }) {
  if (entries.length === 0) return null;
  return (
    <Section id="certificates" title={getDict(lang).sections.certificates}>
      <ul className="flex flex-wrap justify-center gap-3 sm:gap-4">
        {groupCertificates(entries).map((item) =>
          item.kind === "single" ? (
            <CertificateCard key={item.cert.slug} cert={item.cert} />
          ) : (
            <CertificateGroupCard key={item.name} name={item.name} certs={item.certs} />
          ),
        )}
      </ul>
    </Section>
  );
}
