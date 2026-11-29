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

export function getProjects(): Project[] {
  return load("projects", projectSchema).sort((a, b) => a.order - b.order);
}

export function getExperience(): Experience[] {
  return load("experience", experienceSchema).sort((a, b) => a.order - b.order);
}

export function getCertificates(): Certificate[] {
  return load("certificates", certificateSchema).sort((a, b) => b.issued.localeCompare(a.issued));
}
