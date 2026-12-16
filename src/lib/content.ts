import fs from "node:fs";
import path from "node:path";
import type { ZodType } from "zod";
import {
  certificateSchema,
  experienceSchema,
  projectSchema,
  type Certificate,
  type Experience,
  type Project,
} from "./schema";

const ROOT = path.join(process.cwd(), "content");

function load<T>(kind: string, schema: ZodType<T>): (T & { slug: string })[] {
  const dir = path.join(ROOT, kind);
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir)
    .filter((f) => f.endsWith(".json"))
    .sort()
    .map((file) => {
      const raw = JSON.parse(fs.readFileSync(path.join(dir, file), "utf8"));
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

export function getProjects(): Project[] {
  return assertProjectImages(load("projects", projectSchema)).sort((a, b) => a.order - b.order);
}

export function getExperience(): Experience[] {
  return load("experience", experienceSchema).sort((a, b) => a.order - b.order);
}

export function getCertificates(): Certificate[] {
  return load("certificates", certificateSchema).sort((a, b) => b.issued.localeCompare(a.issued));
}
