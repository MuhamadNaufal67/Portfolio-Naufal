import { existsSync, mkdirSync, mkdtempSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { getCertificates, getExperience, getProjects } from "../src/lib/content";

describe("content", () => {
  const projects = getProjects();
  it("loads the five seeded projects in order with unique reelNames", () => {
    expect(projects).toHaveLength(5);
    const names = projects.map((p) => p.reelName);
    expect(new Set(names).size).toBe(names.length);
    const orders = projects.map((p) => p.order);
    expect(orders).toEqual([...orders].sort((a, b) => a - b));
  });
  it("never names the internship institution", () => {
    expect(JSON.stringify(projects)).not.toMatch(/BP3IP/i);
  });
  it("loads the internship, lab assistant and independent study experience, newest first, each pointing at an existing certificate", () => {
    const experience = getExperience();
    expect(experience.map((e) => e.slug)).toEqual([
      "bp3ip-internship",
      "asprak-keamanan-sistem-informasi",
      "vinix7-independent-study",
    ]);
    expect(experience.find((e) => e.slug === "bp3ip-internship")?.certificate).toBe("bp3ip-internship");
    expect(experience.find((e) => e.slug === "vinix7-independent-study")?.highlights).toHaveLength(7);
    for (const e of experience) {
      if (e.certificate) expect(getCertificates().map((c) => c.slug), e.slug).toContain(e.certificate);
    }
  });
});

describe("content: certificates", () => {
  const certificates = getCertificates();
  const publicDir = path.join(process.cwd(), "public");

  it("loads the eight certificates, all valid against certificateSchema", () => {
    // getCertificates() throws on any schema error, so loading them is the validation
    expect(certificates).toHaveLength(8);
    expect(certificates.map((c) => c.slug).sort()).toEqual([
      "asprak-keamanan-sistem-informasi",
      "bp3ip-internship",
      "softskill-career-mapping",
      "softskill-career-readiness-test",
      "softskill-career-values",
      "softskill-problem-solvers-toolkit",
      "softskill-professional-communication",
      "vinix7-independent-study",
    ]);
  });
  it("points every image at a file that exists in public/certificates", () => {
    for (const c of certificates) {
      expect(c.image, c.slug).toMatch(/^\/certificates\/[a-z0-9-]+\.webp$/);
      expect(existsSync(path.join(publicDir, ...c.image.split("/").filter(Boolean))), c.image).toBe(true);
    }
  });
  it("gives every certificate a short description for the details dialog", () => {
    for (const c of certificates) {
      expect(c.description, c.slug).toBeTruthy();
      expect(c.description!.length, c.slug).toBeLessThanOrEqual(220);
    }
  });
  it("lists the newest certificate first", () => {
    const issued = certificates.map((c) => c.issued);
    expect(issued).toEqual([...issued].sort().reverse());
  });
  it("ships no PDFs from public/ (they can carry QR codes or numbers)", () => {
    for (const c of certificates) expect(c.pdf, c.slug).toBeUndefined();
    expect(readdirSync(path.join(publicDir, "certificates")).filter((f) => f.toLowerCase().endsWith(".pdf"))).toEqual([]);
  });
});

describe("content: project screenshots", () => {
  let dir: string | null = null;
  afterEach(() => {
    vi.restoreAllMocks();
    vi.resetModules();
    if (dir) rmSync(dir, { recursive: true, force: true });
    dir = null;
  });

  // Builds a throwaway project root with one project JSON (and optionally its image),
  // points process.cwd() at it, and loads a fresh copy of the content module.
  async function loadFrom(project: Record<string, unknown>, file: string, withImage: boolean) {
    dir = mkdtempSync(path.join(tmpdir(), "content-"));
    mkdirSync(path.join(dir, "content", "projects"), { recursive: true });
    writeFileSync(path.join(dir, "content", "projects", file), JSON.stringify(project));
    if (withImage && typeof project.image === "string") {
      mkdirSync(path.join(dir, "public", "projects"), { recursive: true });
      writeFileSync(path.join(dir, "public", ...project.image.split("/").filter(Boolean)), "");
    }
    vi.spyOn(process, "cwd").mockReturnValue(dir);
    vi.resetModules();
    return import("../src/lib/content");
  }

  const demo = {
    title: "Demo",
    reelName: "DEMO",
    summary: "Short summary.",
    stack: [],
    status: "demo",
    liveUrl: "https://example.vercel.app",
    order: 1,
    image: "/projects/demo.png",
    imageAlt: "Landing page of Demo",
  };

  it("loads a project whose image exists under public/", async () => {
    const { getProjects } = await loadFrom(demo, "demo.json", true);
    expect(getProjects().map((p) => p.image)).toEqual(["/projects/demo.png"]);
  });
  it("fails with the JSON file name and image path when the image is missing", async () => {
    const { getProjects } = await loadFrom(demo, "demo.json", false);
    expect(() => getProjects()).toThrow(
      "Invalid content/projects/demo.json -> image /projects/demo.png not found (expected file public/projects/demo.png)",
    );
  });
  it("also checks every gallery image and names the missing one", async () => {
    const gallery = [{ image: "/projects/demo-2.png", alt: "Halaman kedua" }];
    const { getProjects } = await loadFrom({ ...demo, gallery }, "demo.json", true);
    expect(() => getProjects()).toThrow(
      "Invalid content/projects/demo.json -> image /projects/demo-2.png not found (expected file public/projects/demo-2.png)",
    );
    writeFileSync(path.join(String(dir), "public", "projects", "demo-2.png"), "");
    expect(getProjects()[0].gallery).toEqual(gallery);
  });
  it("does not check anything for projects without an image", async () => {
    const { image: _i, imageAlt: _a, ...plain } = demo;
    const { getProjects } = await loadFrom(plain, "plain.json", false);
    expect(getProjects()).toHaveLength(1);
  });
});
