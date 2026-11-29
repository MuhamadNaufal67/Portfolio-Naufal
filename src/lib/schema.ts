import { z } from "zod";

export type ProjectStatus = "live" | "repo" | "demo" | "private";

const httpsUrl = z
  .string()
  .url("must be a valid URL")
  .refine((u) => u.startsWith("https://"), "must start with https://");

export const projectSchema = z
  .object({
    title: z.string().min(1),
    reelName: z
      .string()
      .min(2, "reelName needs at least 2 characters")
      .max(16, "reelName is at most 16 characters")
      .regex(/^[A-Z0-9 ]+$/, "reelName allows only A-Z, 0-9 and spaces"),
    summary: z.string().min(1).max(120, "summary is at most 120 characters"),
    stack: z.array(z.string().min(1)),
    status: z.enum(["live", "repo", "demo", "private"]),
    liveUrl: httpsUrl.optional(),
    repoUrl: httpsUrl.optional(),
    order: z.number().int(),
  })
  .superRefine((p, ctx) => {
    const need = (key: "liveUrl" | "repoUrl") => {
      if (!p[key]) ctx.addIssue({ code: "custom", path: [key], message: `${key} is required for status "${p.status}"` });
    };
    const forbid = (key: "liveUrl" | "repoUrl") => {
      if (p[key]) ctx.addIssue({ code: "custom", path: [key], message: `${key} is not allowed for status "${p.status}"` });
    };
    switch (p.status) {
      case "live":
        need("liveUrl");
        need("repoUrl");
        break;
      case "repo":
        need("repoUrl");
        forbid("liveUrl");
        break;
      case "demo":
        need("liveUrl");
        forbid("repoUrl");
        break;
      case "private":
        forbid("liveUrl");
        forbid("repoUrl");
        break;
    }
  });

export const experienceSchema = z.object({
  role: z.string().min(1),
  org: z.string().min(1),
  period: z.string().min(1),
  summary: z.string().min(1),
  certificate: z.string().optional(),
  order: z.number().int().default(0),
});

export const certificateSchema = z.object({
  title: z.string().min(1),
  issuer: z.string().min(1),
  issued: z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/, "issued must be YYYY-MM"),
  image: z.string().startsWith("/certificates/"),
  pdf: z.string().startsWith("/certificates/").optional(),
});

export type Project = z.infer<typeof projectSchema> & { slug: string };
export type Experience = z.infer<typeof experienceSchema> & { slug: string };
export type Certificate = z.infer<typeof certificateSchema> & { slug: string };

export function projectButtons(p: Pick<Project, "status" | "liveUrl" | "repoUrl">) {
  const out: { label: "Live Demo" | "Repo"; href: string }[] = [];
  if ((p.status === "live" || p.status === "demo") && p.liveUrl) out.push({ label: "Live Demo", href: p.liveUrl });
  if ((p.status === "live" || p.status === "repo") && p.repoUrl) out.push({ label: "Repo", href: p.repoUrl });
  return out;
}
