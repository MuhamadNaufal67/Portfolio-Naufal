import { z } from "zod";

export type ProjectStatus = "live" | "repo" | "demo" | "private";

const httpsUrl = z
  .string()
  .url("must be a valid URL")
  .refine((u) => u.startsWith("https://"), "must start with https://");

const projectImagePath = z
  .string()
  .regex(
    /^\/projects\/[a-z0-9-]+\.(png|jpe?g|webp)$/,
    "image must look like /projects/<name>.png|jpg|jpeg|webp (lowercase letters, digits, dashes)",
  );
const imageAltText = z.string().min(1, "imageAlt needs at least 1 character").max(140, "imageAlt is at most 140 characters");

export const projectSchema = z
  .object({
    title: z.string().min(1),
    reelName: z
      .string()
      .min(2, "reelName needs at least 2 characters")
      .max(16, "reelName is at most 16 characters")
      .regex(/^[A-Z0-9 ]+$/, "reelName allows only A-Z, 0-9 and spaces"),
    summary: z.string().min(1).max(160, "summary is at most 160 characters"),
    /** Optional: what you did on the project, e.g. "Full-stack developer (solo)". Shown on the Work card. */
    role: z
      .string()
      .trim()
      .min(2, "role needs at least 2 characters")
      .max(60, "role is at most 60 characters")
      .optional(),
    stack: z.array(z.string().min(1)),
    status: z.enum(["live", "repo", "demo", "private"]),
    liveUrl: httpsUrl.optional(),
    repoUrl: httpsUrl.optional(),
    order: z.number().int(),
    image: projectImagePath.optional(),
    imageAlt: imageAltText.optional(),
    /** Optional: more screenshots shown after the cover (`image`) in the card's gallery. Needs a cover. */
    gallery: z
      .array(z.object({ image: projectImagePath, alt: imageAltText }))
      .min(1, "gallery needs at least 1 image (leave it out instead)")
      .max(8, "gallery is at most 8 images")
      .optional(),
  })
  .superRefine((p, ctx) => {
    // Screenshots are allowed for every status, including "private" (a private repo can still show a picture).
    // A private project's screenshot must have institution names and logos removed before it is committed.
    if (p.image !== undefined && p.imageAlt === undefined)
      ctx.addIssue({ code: "custom", path: ["imageAlt"], message: "imageAlt is required when image is set" });
    if (p.imageAlt !== undefined && p.image === undefined)
      ctx.addIssue({ code: "custom", path: ["image"], message: "image is required when imageAlt is set" });

    if (p.gallery !== undefined && p.image === undefined)
      ctx.addIssue({ code: "custom", path: ["gallery"], message: "gallery needs a cover: set image and imageAlt too" });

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
  /** Optional bullet list shown under the summary: what was learned or built. */
  highlights: z.array(z.string().trim().min(1)).optional(),
  certificate: z.string().optional(),
  order: z.number().int().default(0),
});

export const certificateSchema = z.object({
  title: z.string().min(1),
  issuer: z.string().min(1),
  issued: z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/, "issued must be YYYY-MM"),
  image: z.string().startsWith("/certificates/"),
  pdf: z.string().startsWith("/certificates/").optional(),
  /** Certificates that share the same group are shown as one card; opening it lists each certificate. */
  group: z.string().trim().min(1).optional(),
  /** Shown in the details dialog when a visitor opens the certificate: what it is and what it covers. */
  description: z.string().trim().min(1).max(220, "description is at most 220 characters").optional(),
});

export type Project = z.infer<typeof projectSchema> & { slug: string };
export type Experience = z.infer<typeof experienceSchema> & { slug: string };
export type Certificate = z.infer<typeof certificateSchema> & { slug: string };

export function projectButtons(p: Pick<Project, "status" | "liveUrl" | "repoUrl">) {
  const out: { label: "Demo Langsung" | "Repo"; href: string }[] = [];
  if ((p.status === "live" || p.status === "demo") && p.liveUrl) out.push({ label: "Demo Langsung", href: p.liveUrl });
  if ((p.status === "live" || p.status === "repo") && p.repoUrl) out.push({ label: "Repo", href: p.repoUrl });
  return out;
}
