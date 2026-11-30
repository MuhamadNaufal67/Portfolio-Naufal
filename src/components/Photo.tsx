import path from "node:path";
import Image from "next/image";
import { firstExisting, type AssetCandidate } from "./publicAsset";

const CANDIDATES: ReadonlyArray<AssetCandidate> = [
  ["/photo.jpg", path.join(process.cwd(), "public", "photo.jpg")],
  ["/photo.webp", path.join(process.cwd(), "public", "photo.webp")],
  ["/photo.png", path.join(process.cwd(), "public", "photo.png")],
];

export const PHOTO_ALT = "Portrait of Muhamad Naufal Nazih";

/** Returns the public URL of the first portrait file that exists (jpg, webp, png), or null. */
export function findPhoto(exists?: (file: string) => boolean): string | null {
  return firstExisting(CANDIDATES, exists);
}

/** Round portrait beside the name in the hero. Renders nothing until a file exists in public/. */
export function Photo({ src = findPhoto() }: { src?: string | null }) {
  if (!src) return null;
  return (
    <Image
      src={src}
      alt={PHOTO_ALT}
      width={160}
      height={160}
      sizes="(min-width: 1024px) 80px, 64px"
      priority
      data-photo
      className="aspect-square w-16 shrink-0 rounded-full border border-border bg-surface object-cover object-top shadow-card ring-4 ring-surface lg:w-20"
    />
  );
}
