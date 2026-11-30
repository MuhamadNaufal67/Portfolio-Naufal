import { existsSync } from "node:fs";

/** [public URL, absolute file path] — build the path from literals so the bundler traces only that file. */
export type AssetCandidate = readonly [url: string, file: string];

/** Returns the URL of the first candidate whose file exists, or null. */
export function firstExisting(
  candidates: ReadonlyArray<AssetCandidate>,
  exists: (file: string) => boolean = existsSync,
): string | null {
  for (const [url, file] of candidates) {
    // The page is prerendered, so this check only runs at build time; no file tracing needed.
    if (exists(/*turbopackIgnore: true*/ file)) return url;
  }
  return null;
}
