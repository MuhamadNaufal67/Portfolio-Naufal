import path from "node:path";
import { firstExisting, type AssetCandidate } from "./publicAsset";

const CANDIDATES: ReadonlyArray<AssetCandidate> = [["/cv.pdf", path.join(process.cwd(), "public", "cv.pdf")]];

/** Returns "/cv.pdf" when public/cv.pdf exists, otherwise null. */
export function findCv(exists?: (file: string) => boolean): string | null {
  return firstExisting(CANDIDATES, exists);
}

/** "Download CV" button. Renders nothing until the owner adds public/cv.pdf. */
export function CvLink({ src = findCv(), className }: { src?: string | null; className: string }) {
  if (!src) return null;
  return (
    <a href={src} download="Muhamad-Naufal-Nazih-CV.pdf" data-cv className={className}>
      Download CV
    </a>
  );
}
