import path from "node:path";
import Image from "next/image";
import { firstExisting, type AssetCandidate } from "./publicAsset";

const CANDIDATES: ReadonlyArray<AssetCandidate> = [
  ["/photo.jpg", path.join(process.cwd(), "public", "photo.jpg")],
  ["/photo.webp", path.join(process.cwd(), "public", "photo.webp")],
  ["/photo.png", path.join(process.cwd(), "public", "photo.png")],
];

export const PHOTO_ALT = "Foto Muhamad Naufal Nazih";

/** Returns the public URL of the first portrait file that exists (jpg, webp, png), or null. */
export function findPhoto(exists?: (file: string) => boolean): string | null {
  return firstExisting(CANDIDATES, exists);
}

/** Round portrait on a yellow disc beside the name in the hero. Renders nothing until a file exists in public/. */
export function Photo({ src = findPhoto(), alt = PHOTO_ALT }: { src?: string | null; alt?: string }) {
  if (!src) return null;
  return (
    <Image
      src={src}
      alt={alt}
      width={160}
      height={160}
      sizes="(min-width: 640px) 64px, 56px"
      priority
      data-photo
      className="aspect-square w-14 shrink-0 rounded-full bg-accent object-cover object-top ring-2 ring-accent/40 ring-offset-2 ring-offset-bg sm:w-16"
    />
  );
}
