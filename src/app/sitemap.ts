import type { MetadataRoute } from "next";
import { siteUrl } from "./site-url";

/** One-page site: a single entry, only when the public origin is known. */
export default function sitemap(): MetadataRoute.Sitemap {
  const base = siteUrl();
  if (!base) return [];
  return [{ url: `${base}/`, lastModified: new Date(), changeFrequency: "monthly", priority: 1 }];
}
