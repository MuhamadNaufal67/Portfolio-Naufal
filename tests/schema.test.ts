import { describe, expect, it } from "vitest";
import { certificateSchema, projectButtons, projectSchema } from "../src/lib/schema";

const base = {
  title: "Demo Project",
  reelName: "DEMO PROJECT",
  summary: "A short one-sentence summary.",
  stack: ["Laravel"],
  order: 1,
};
const live = "https://example.vercel.app";
const repo = "https://github.com/MuhamadNaufal67/demo";

describe("projectSchema status rules", () => {
  it("live needs both urls", () => {
    expect(projectSchema.safeParse({ ...base, status: "live", liveUrl: live, repoUrl: repo }).success).toBe(true);
    expect(projectSchema.safeParse({ ...base, status: "live", liveUrl: live }).success).toBe(false);
    expect(projectSchema.safeParse({ ...base, status: "live", repoUrl: repo }).success).toBe(false);
  });
  it("repo needs repoUrl and forbids liveUrl", () => {
    expect(projectSchema.safeParse({ ...base, status: "repo", repoUrl: repo }).success).toBe(true);
    expect(projectSchema.safeParse({ ...base, status: "repo" }).success).toBe(false);
    expect(projectSchema.safeParse({ ...base, status: "repo", repoUrl: repo, liveUrl: live }).success).toBe(false);
  });
  it("demo needs liveUrl and forbids repoUrl", () => {
    expect(projectSchema.safeParse({ ...base, status: "demo", liveUrl: live }).success).toBe(true);
    expect(projectSchema.safeParse({ ...base, status: "demo" }).success).toBe(false);
    expect(projectSchema.safeParse({ ...base, status: "demo", liveUrl: live, repoUrl: repo }).success).toBe(false);
  });
  it("private forbids both urls", () => {
    expect(projectSchema.safeParse({ ...base, status: "private" }).success).toBe(true);
    expect(projectSchema.safeParse({ ...base, status: "private", liveUrl: live }).success).toBe(false);
    expect(projectSchema.safeParse({ ...base, status: "private", repoUrl: repo }).success).toBe(false);
  });
});

describe("projectSchema fields", () => {
  const ok = { ...base, status: "private" as const };
  it("reelName: A-Z 0-9 space, 1..16", () => {
    expect(projectSchema.safeParse({ ...ok, reelName: "a" }).success).toBe(false);
    expect(projectSchema.safeParse({ ...ok, reelName: "A".repeat(17) }).success).toBe(false);
    expect(projectSchema.safeParse({ ...ok, reelName: "ÉMOJI 😀" }).success).toBe(false);
    expect(projectSchema.safeParse({ ...ok, reelName: "A".repeat(16) }).success).toBe(true);
  });
  it("summary max 160", () => {
    expect(projectSchema.safeParse({ ...ok, summary: "x".repeat(160) }).success).toBe(true);
    expect(projectSchema.safeParse({ ...ok, summary: "x".repeat(161) }).success).toBe(false);
  });
  it("urls must be https", () => {
    expect(projectSchema.safeParse({ ...base, status: "demo", liveUrl: "http://a.com" }).success).toBe(false);
    expect(projectSchema.safeParse({ ...base, status: "demo", liveUrl: "not a url" }).success).toBe(false);
  });
  it("allows an empty stack", () => {
    expect(projectSchema.safeParse({ ...ok, stack: [] }).success).toBe(true);
  });
});

describe("projectSchema gallery", () => {
  const priv = { ...base, status: "private" as const, image: "/projects/a.png", imageAlt: "Cover" };
  const extra = { image: "/projects/a-2.png", alt: "Halaman kedua" };
  const messages = (r: ReturnType<typeof projectSchema.safeParse>) =>
    r.success ? [] : r.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`);

  it("accepts extra screenshots after the cover, up to 8", () => {
    expect(projectSchema.safeParse({ ...priv, gallery: [extra] }).success).toBe(true);
    expect(projectSchema.safeParse({ ...priv, gallery: Array(8).fill(extra) }).success).toBe(true);
    expect(projectSchema.safeParse(priv).success).toBe(true);
  });
  it("rejects an empty or oversized gallery", () => {
    expect(messages(projectSchema.safeParse({ ...priv, gallery: [] }))).toContain(
      "gallery: gallery needs at least 1 image (leave it out instead)",
    );
    expect(projectSchema.safeParse({ ...priv, gallery: Array(9).fill(extra) }).success).toBe(false);
  });
  it("needs a cover, and each entry needs a valid path and alt text", () => {
    const { image: _i, imageAlt: _a, ...noCover } = priv;
    expect(messages(projectSchema.safeParse({ ...noCover, gallery: [extra] }))).toContain(
      "gallery: gallery needs a cover: set image and imageAlt too",
    );
    expect(projectSchema.safeParse({ ...priv, gallery: [{ image: "/projects/A b.png", alt: "x" }] }).success).toBe(false);
    expect(projectSchema.safeParse({ ...priv, gallery: [{ image: extra.image, alt: "" }] }).success).toBe(false);
    expect(projectSchema.safeParse({ ...priv, gallery: [{ image: extra.image, alt: "x".repeat(141) }] }).success).toBe(false);
  });
});

describe("projectSchema image", () => {
  const demo = { ...base, status: "demo" as const, liveUrl: live };
  const shot = { image: "/projects/demo-project.png", imageAlt: "Landing page of Demo Project" };
  const messages = (r: ReturnType<typeof projectSchema.safeParse>) =>
    r.success ? [] : r.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`);

  it("accepts a valid image with alt text", () => {
    expect(projectSchema.safeParse({ ...demo, ...shot }).success).toBe(true);
    expect(projectSchema.safeParse({ ...demo, image: "/projects/a-1.webp", imageAlt: "x" }).success).toBe(true);
    expect(projectSchema.safeParse({ ...demo, image: "/projects/a.jpeg", imageAlt: "x".repeat(140) }).success).toBe(true);
  });
  it("rejects image without imageAlt, and imageAlt without image", () => {
    const noAlt = projectSchema.safeParse({ ...demo, image: shot.image });
    expect(noAlt.success).toBe(false);
    expect(messages(noAlt)).toContain("imageAlt: imageAlt is required when image is set");
    const noImage = projectSchema.safeParse({ ...demo, imageAlt: shot.imageAlt });
    expect(noImage.success).toBe(false);
    expect(messages(noImage)).toContain("image: image is required when imageAlt is set");
    expect(projectSchema.safeParse({ ...demo, image: shot.image, imageAlt: "" }).success).toBe(false);
    expect(projectSchema.safeParse({ ...demo, image: shot.image, imageAlt: "x".repeat(141) }).success).toBe(false);
  });
  it("allows an image on a private project, still requires imageAlt, and still forbids links", () => {
    expect(projectSchema.safeParse({ ...base, status: "private", ...shot }).success).toBe(true);
    const noAlt = projectSchema.safeParse({ ...base, status: "private", image: shot.image });
    expect(noAlt.success).toBe(false);
    expect(messages(noAlt)).toContain("imageAlt: imageAlt is required when image is set");
    expect(projectSchema.safeParse({ ...base, status: "private", imageAlt: "x" }).success).toBe(false);
    expect(projectSchema.safeParse({ ...base, status: "private", ...shot, repoUrl: repo }).success).toBe(false);
  });
  it("rejects invalid image paths", () => {
    for (const image of [
      "projects/a.png",
      "/certificates/a.png",
      "/projects/A.png",
      "/projects/a b.png",
      "/projects/../secret.png",
      "/projects/sub/a.png",
      "/projects/a.gif",
      "/projects/a.svg",
      "https://example.com/projects/a.png",
    ]) {
      expect(projectSchema.safeParse({ ...demo, image, imageAlt: "x" }).success, image).toBe(false);
    }
  });
});

describe("projectButtons", () => {
  const p = (status: "live" | "repo" | "demo" | "private") =>
    projectSchema.parse({
      ...base,
      status,
      ...(status === "live" ? { liveUrl: live, repoUrl: repo } : {}),
      ...(status === "repo" ? { repoUrl: repo } : {}),
      ...(status === "demo" ? { liveUrl: live } : {}),
    });
  it("maps statuses to buttons", () => {
    expect(projectButtons(p("live")).map((b) => b.label)).toEqual(["Demo Langsung", "Repo"]);
    expect(projectButtons(p("repo")).map((b) => b.label)).toEqual(["Repo"]);
    expect(projectButtons(p("demo")).map((b) => b.label)).toEqual(["Demo Langsung"]);
    expect(projectButtons(p("private"))).toEqual([]);
  });
});

describe("certificateSchema", () => {
  it("requires YYYY-MM", () => {
    const c = { title: "T", issuer: "I", image: "/certificates/a.png" };
    expect(certificateSchema.safeParse({ ...c, issued: "2026-03" }).success).toBe(true);
    expect(certificateSchema.safeParse({ ...c, issued: "2026-13" }).success).toBe(false);
    expect(certificateSchema.safeParse({ ...c, issued: "03/2026" }).success).toBe(false);
    expect(certificateSchema.safeParse({ ...c, issued: "2026-03", group: "Series" }).success).toBe(true);
    expect(certificateSchema.safeParse({ ...c, issued: "2026-03", group: "  " }).success).toBe(false);
  });
});

describe("projectSchema role", () => {
  const demo = { ...base, status: "demo" as const, liveUrl: live };
  it("is optional", () => {
    expect(projectSchema.safeParse(demo).success).toBe(true);
  });
  it("accepts a short role and trims it", () => {
    const r = projectSchema.safeParse({ ...demo, role: "  Full-stack developer (solo)  " });
    expect(r.success).toBe(true);
    expect(r.success && r.data.role).toBe("Full-stack developer (solo)");
  });
  it("is allowed on private projects (it describes you, not the client)", () => {
    expect(projectSchema.safeParse({ ...base, status: "private", role: "Backend developer" }).success).toBe(true);
  });
  it("rejects empty, too short and too long roles", () => {
    for (const role of ["", " ", "x", "x".repeat(61)]) {
      expect(projectSchema.safeParse({ ...demo, role }).success, JSON.stringify(role)).toBe(false);
    }
    expect(projectSchema.safeParse({ ...demo, role: "x".repeat(60) }).success).toBe(true);
  });
});
