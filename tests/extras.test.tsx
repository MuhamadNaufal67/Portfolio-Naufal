import { readFileSync } from "node:fs";
import path from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { siteUrl } from "../src/app/site-url";
import { CvLink, findCv } from "../src/components/CvLink";
import NotFound from "../src/components/NotFoundPage";

describe("siteUrl", () => {
  it("prefers NEXT_PUBLIC_SITE_URL and drops a trailing slash", () => {
    expect(siteUrl({ NEXT_PUBLIC_SITE_URL: "https://example.dev/", VERCEL_PROJECT_PRODUCTION_URL: "x.vercel.app" })).toBe(
      "https://example.dev",
    );
  });
  it("falls back to the Vercel production domain", () => {
    expect(siteUrl({ VERCEL_PROJECT_PRODUCTION_URL: "portfolio.vercel.app" })).toBe("https://portfolio.vercel.app");
  });
  it("is null when no public origin is known (local builds)", () => {
    expect(siteUrl({})).toBeNull();
    expect(siteUrl({ NEXT_PUBLIC_SITE_URL: "  " })).toBeNull();
  });
});

describe("sitemap and robots", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.resetModules();
  });
  async function load(env: Record<string, string>) {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", env.NEXT_PUBLIC_SITE_URL ?? "");
    vi.stubEnv("VERCEL_PROJECT_PRODUCTION_URL", env.VERCEL_PROJECT_PRODUCTION_URL ?? "");
    vi.resetModules();
    const sitemap = (await import("../src/app/sitemap")).default;
    const robots = (await import("../src/app/robots")).default;
    return { sitemap: sitemap(), robots: robots() };
  }
  it("lists the home page in each language and points robots at the sitemap when the origin is known", async () => {
    const { sitemap, robots } = await load({ NEXT_PUBLIC_SITE_URL: "https://example.dev" });
    expect(sitemap.map((e) => e.url)).toEqual(["https://example.dev/", "https://example.dev/en"]);
    expect(sitemap[0].alternates?.languages).toEqual({ id: "https://example.dev/", en: "https://example.dev/en" });
    expect(robots.sitemap).toBe("https://example.dev/sitemap.xml");
    expect(robots.rules).toEqual({ userAgent: "*", allow: "/" });
  });
  it("never invents a domain: empty sitemap and no sitemap line without an origin", async () => {
    const { sitemap, robots } = await load({});
    expect(sitemap).toEqual([]);
    expect(robots.sitemap).toBeUndefined();
  });
});

describe("CV slot", () => {
  const having = (...names: string[]) => (file: string) => names.includes(path.basename(file));
  it("finds public/cv.pdf only", () => {
    expect(findCv(having("cv.pdf"))).toBe("/cv.pdf");
    expect(findCv(having("resume.pdf", "cv.docx"))).toBeNull();
  });
  it("renders nothing without the file and a download link with it", () => {
    expect(renderToStaticMarkup(<CvLink src={null} className="x" />)).toBe("");
    const html = renderToStaticMarkup(<CvLink src="/cv.pdf" className="x" />);
    expect(html).toContain('href="/cv.pdf"');
    expect(html).toContain('download="Muhamad-Naufal-Nazih-CV.pdf"');
    expect(html).toContain(">Unduh CV</a>");
  });
  it("is not in the repo yet, so the button stays hidden", () => {
    expect(findCv()).toBeNull();
  });
});

describe("404 page", () => {
  const html = renderToStaticMarkup(<NotFound />);
  it("says what happened and offers a way back", () => {
    expect(html).toContain("<h1");
    expect(html).toContain("Halaman tidak ditemukan");
    expect(html).toMatch(/<a href="\/"[^>]*>Kembali ke portofolio<\/a>/);
    expect(html).toMatch(/<a href="\/#work"[^>]*>Lihat proyek<\/a>/);
  });
  it("keeps the decorative terminal away from screen readers", () => {
    expect(html).toMatch(/<div aria-hidden="true" class="terminal/);
  });
});

describe("scroll effects", () => {
  const css = readFileSync(new URL("../src/app/globals.css", import.meta.url), "utf8");
  const block = css.slice(css.indexOf("@supports (animation-timeline: view())"));
  it("only run where scroll-driven animations exist and motion is welcome", () => {
    expect(block).toMatch(/^@supports \(animation-timeline: view\(\)\) \{\s*@media \(prefers-reduced-motion: no-preference\) \{/);
    const start = css.indexOf("@supports (animation-timeline: view())");
    for (const cls of ["reveal", "section-rule", "scroll-progress"]) {
      // every rule that sets a scroll-driven animation lives inside that guarded block
      const at = [...css.matchAll(new RegExp(`\\.${cls} \\{[^}]*animation:`, "g"))].map((m) => m.index ?? -1);
      expect(at.length, cls).toBe(1);
      expect(at[0], cls).toBeGreaterThan(start);
    }
  });
  it("hero parallax drifts the backdrop with `translate`, inside the same guarded block", () => {
    const start = css.indexOf("@supports (animation-timeline: view())");
    const at = css.indexOf(".hero-backdrop::before {\n      animation: hero-parallax");
    expect(at).toBeGreaterThan(start);
    expect(css).toMatch(/\.hero-backdrop::before \{\s*animation: hero-parallax linear both;\s*animation-timeline: scroll\(root block\);/);
    const keyframes = css.slice(css.indexOf("@keyframes hero-parallax"), css.indexOf("@keyframes reveal-up"));
    expect(keyframes).toContain("translate:");
    expect(keyframes).not.toContain("transform:");
  });
  it("reveal moves with `translate`, so it never overrides the cards' hover transform", () => {
    const keyframes = css.slice(css.indexOf("@keyframes reveal-up"), css.indexOf("@keyframes rule-draw"));
    expect(keyframes).toContain("translate:");
    expect(keyframes).not.toContain("transform:");
  });
  it("finish within the element's own entry, so the last block on the page always completes", () => {
    expect(css).toMatch(/\.reveal \{\s*animation: reveal-up linear both;\s*animation-timeline: view\(\);\s*animation-range: entry 0% entry 80%;/);
  });
});
