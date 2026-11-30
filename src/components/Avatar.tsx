import path from "node:path";
import Image from "next/image";
import { firstExisting, type AssetCandidate } from "./publicAsset";

const CANDIDATES: ReadonlyArray<AssetCandidate> = [
  ["/avatar.png", path.join(process.cwd(), "public", "avatar.png")],
  ["/avatar.webp", path.join(process.cwd(), "public", "avatar.webp")],
  ["/avatar.jpg", path.join(process.cwd(), "public", "avatar.jpg")],
];

/** Returns the public URL of the first avatar file that exists (png, webp, jpg), or null. */
export function findAvatar(exists?: (file: string) => boolean): string | null {
  return firstExisting(CANDIDATES, exists);
}

/** Decorative avatar in the Contact section. Renders nothing until a file exists in public/. */
export function Avatar({ src = findAvatar(), className = "" }: { src?: string | null; className?: string }) {
  if (!src) return null;
  return (
    <div className={`shrink-0 ${className}`} data-avatar>
      <Image src={src} alt="" width={240} height={240} className="h-auto w-full select-none" />
    </div>
  );
}
