import fs from "node:fs";
import path from "node:path";
import type { ZodType } from "zod";
import { DEFAULT_LANG, type Lang } from "./i18n";
import {
  certificateSchema,
  experienceSchema,
  projectSchema,
  type Certificate,
  type Experience,
  type Project,
} from "./schema";

const ROOT = path.join(process.cwd(), "content");

/**
 * Overlay a translation file on the Indonesian source. Only the keys in the translation change
 * (text fields); links, images, dates and ordering always come from the source file, so the two
 * languages cannot drift apart. `gallery` is merged by position: only each entry's `alt` is replaced.
 */
export function applyTranslation(base: Record<string, unknown>, tr: Record<string, unknown>): Record<string, unknown> {
  const out: Record<string, unknown> = { ...base };
  for (const [key, value] of Object.entries(tr)) {
    if (key === "gallery" && Array.isArray(base.gallery) && Array.isArray(value)) {
      out.gallery = base.gallery.map((g: Record<string, unknown>, i: number) => ({
        ...g,
        ...(typeof (value[i] as { alt?: unknown } | undefined)?.alt === "string" ? { alt: (value[i] as { alt: string }).alt } : {}),
      }));
    } else if (!["image", "pdf", "liveUrl", "repoUrl", "status", "order", "issued", "stack", "reelName", "slug"].includes(key)) {
      out[key] = value;
    }
  }
  return out;
}

function load<T>(kind: string, schema: ZodType<T>, lang: Lang = DEFAULT_LANG): (T & { slug: string })[] {
  const dir = path.join(ROOT, kind);
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir)
    .filter((f) => f.endsWith(".json"))
    .sort()
    .map((file) => {
      let raw = JSON.parse(fs.readFileSync(path.join(dir, file), "utf8"));
      if (lang !== DEFAULT_LANG) {
        const trFile = path.join(ROOT, lang, kind, file);
        if (fs.existsSync(trFile)) raw = applyTranslation(raw, JSON.parse(fs.readFileSync(trFile, "utf8")));
      }
      const parsed = schema.safeParse(raw);
      if (!parsed.success) {
        const issues = parsed.error.issues.map((i) => `${i.path.join(".") || "(root)"}: ${i.message}`).join("; ");
        throw new Error(`Invalid content/${kind}/${file} -> ${issues}`);
      }
      return { ...parsed.data, slug: file.replace(/\.json$/, "") };
    });
}

/** A project's screenshot must exist under public/, so the build fails clearly instead of showing a broken image. */
function assertProjectImages(projects: Project[]): Project[] {
  for (const p of projects) {
    const images = [p.image, ...(p.gallery ?? []).map((g) => g.image)];
    for (const image of images) {
      if (!image) continue;
      const file = path.join(process.cwd(), "public", image);
      if (!fs.existsSync(file)) {
        throw new Error(`Invalid content/projects/${p.slug}.json -> image ${image} not found (expected file public${image})`);
      }
    }
  }
  return projects;
}

export function getProjects(lang: Lang = DEFAULT_LANG): Project[] {
  return assertProjectImages(load("projects", projectSchema, lang)).sort((a, b) => a.order - b.order);
}

export function getExperience(lang: Lang = DEFAULT_LANG): Experience[] {
  return load("experience", experienceSchema, lang).sort((a, b) => a.order - b.order);
}

export function getCertificates(lang: Lang = DEFAULT_LANG): Certificate[] {
  return load("certificates", certificateSchema, lang).sort((a, b) => b.issued.localeCompare(a.issued));
}
