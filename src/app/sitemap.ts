import type { MetadataRoute } from "next";
import { homePath, LANGS } from "@/lib/i18n";
import { siteUrl } from "./site-url";

/** One-page site in two languages: one entry per language, each pointing at the other. Only when the public origin is known. */
export default function sitemap(): MetadataRoute.Sitemap {
  const base = siteUrl();
  if (!base) return [];
  const url = (path: string) => (path === "/" ? `${base}/` : `${base}${path}`);
  const languages = Object.fromEntries(LANGS.map((l) => [l, url(homePath(l))]));
  return LANGS.map((l) => ({
    url: url(homePath(l)),
    lastModified: new Date(),
    changeFrequency: "monthly" as const,
    priority: l === "id" ? 1 : 0.8,
    alternates: { languages },
  }));
}
