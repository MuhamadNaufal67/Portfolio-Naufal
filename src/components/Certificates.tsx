import type { Certificate } from "@/lib/schema";
import { CertificateCard } from "./CertificateCard";
import { Section } from "./Section";

/**
 * Every certificate sits in the same 1280:905 frame (the common A4-landscape export) with
 * object-contain: a slightly taller scan keeps its whole page, nothing is cropped or stretched,
 * and titles line up across a row. Cards flow in a centred flex wrap, so a short last row
 * sits in the middle instead of hanging on the left. Opening a card shows its details dialog.
 */
export function Certificates({ entries }: { entries: Certificate[] }) {
  if (entries.length === 0) return null;
  return (
    <Section id="certificates" title="Certificates">
      <ul className="flex flex-wrap justify-center gap-3 sm:gap-4">
        {entries.map((c) => (
          <CertificateCard key={c.slug} cert={c} />
        ))}
      </ul>
    </Section>
  );
}
