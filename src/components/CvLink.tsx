import path from "node:path";
import { DEFAULT_LANG, getDict, type Lang } from "@/lib/i18n";
import { firstExisting, type AssetCandidate } from "./publicAsset";

const CANDIDATES: ReadonlyArray<AssetCandidate> = [["/cv.pdf", path.join(process.cwd(), "public", "cv.pdf")]];

/** Returns "/cv.pdf" when public/cv.pdf exists, otherwise null. */
export function findCv(exists?: (file: string) => boolean): string | null {
  return firstExisting(CANDIDATES, exists);
}

/** "Unduh CV" button. Renders nothing until the owner adds public/cv.pdf. */
export function CvLink({ src = findCv(), className, lang = DEFAULT_LANG }: { src?: string | null; className: string; lang?: Lang }) {
  if (!src) return null;
  return (
    <a href={src} download="Muhamad-Naufal-Nazih-CV.pdf" data-cv className={className}>
      {getDict(lang).cv.download}
    </a>
  );
}
