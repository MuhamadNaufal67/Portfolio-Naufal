import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { applyTranslation, getCertificates, getExperience, getProjects } from "../src/lib/content";
import { dict, getDict, homePath, isLang, LANGS } from "../src/lib/i18n";
import { projectSchema } from "../src/lib/schema";
import { navItems } from "../src/lib/site";
import { Certificates } from "../src/components/Certificates";
import { monthYear } from "../src/components/CertificateCard";
import { issuedRange } from "../src/components/CertificateGroupCard";
import { Contact } from "../src/components/Contact";
import { Experience } from "../src/components/Experience";
import { Footer } from "../src/components/Footer";
import { Header } from "../src/components/Header";
import { Hero } from "../src/components/Hero";
import { I18nProvider } from "../src/components/I18n";
import { LanguageSwitch } from "../src/components/LanguageSwitch";
import NotFoundPage from "../src/components/NotFoundPage";
import { ProjectCard } from "../src/components/ProjectCard";
import { tickerItems } from "../src/components/Ticker";
import { Work } from "../src/components/Work";

const contentDir = path.join(process.cwd(), "content");
const files = (dir: string) => readdirSync(dir).filter((f) => f.endsWith(".json")).sort();

describe("languages", () => {
  it("serves Indonesian at / and the others under their code", () => {
    expect(LANGS).toEqual(["id", "en"]);
    expect(homePath("id")).toBe("/");
    expect(homePath("en")).toBe("/en");
    expect(isLang("en")).toBe(true);
    expect(isLang("fr")).toBe(false);
    expect(isLang(undefined)).toBe(false);
  });
  it("has the same keys in every dictionary, with no empty text", () => {
    const keys = (o: unknown, prefix = ""): string[] =>
      Object.entries(o as Record<string, unknown>).flatMap(([k, v]) =>
        typeof v === "object" && v !== null ? keys(v, `${prefix}${k}.`) : [`${prefix}${k}`],
      );
    for (const lang of LANGS) expect(keys(dict[lang]), lang).toEqual(keys(dict.id));
    const strings = (o: unknown): string[] =>
      Object.values(o as Record<string, unknown>).flatMap((v) =>
        typeof v === "object" && v !== null ? strings(v) : typeof v === "string" ? [v] : [],
      );
    expect(strings(dict.en).every((s) => s.trim().length > 0)).toBe(true);
  });
  it("formats the terminal counter per language", () => {
    expect(dict.id.terminal.counter(2, 5)).toBe("2/5 proyek");
    expect(dict.en.terminal.counter(2, 5)).toBe("2/5 projects");
  });
});

describe("translated content", () => {
  for (const kind of ["projects", "experience", "certificates"] as const) {
    it(`every ${kind} file has an English file, and none is orphaned`, () => {
      expect(files(path.join(contentDir, "en", kind))).toEqual(files(path.join(contentDir, kind)));
    });
  }
  it("keeps links, images, order and status identical to the Indonesian source", () => {
    const id = getProjects("id");
    const en = getProjects("en");
    expect(en.map((p) => [p.slug, p.title, p.status, p.liveUrl, p.repoUrl, p.image, p.order, p.stack])).toEqual(
      id.map((p) => [p.slug, p.title, p.status, p.liveUrl, p.repoUrl, p.image, p.order, p.stack]),
    );
    expect(en.map((p) => p.gallery?.map((g) => g.image))).toEqual(id.map((p) => p.gallery?.map((g) => g.image)));
  });
  it("really translates the text fields", () => {
    for (const [i, p] of getProjects("id").entries()) {
      const en = getProjects("en")[i];
      expect(en.summary, p.slug).not.toBe(p.summary);
      expect(en.imageAlt, p.slug).not.toBe(p.imageAlt);
      for (const [j, g] of (p.gallery ?? []).entries()) expect(en.gallery?.[j].alt, `${p.slug}[${j}]`).not.toBe(g.alt);
    }
    for (const [i, e] of getExperience("id").entries()) {
      expect(getExperience("en")[i].summary).not.toBe(e.summary);
      expect(getExperience("en")[i].highlights?.length).toBe(e.highlights?.length);
    }
    for (const [i, c] of getCertificates("id").entries()) {
      expect(getCertificates("en")[i].issued).toBe(c.issued);
      expect(getCertificates("en")[i].image).toBe(c.image);
    }
  });
  it("keeps certificate groups together in English (one shared group name)", () => {
    const groups = (lang: "id" | "en") =>
      getCertificates(lang)
        .filter((c) => c.group)
        .map((c) => c.slug)
        .sort();
    expect(groups("en")).toEqual(groups("id"));
    expect(new Set(getCertificates("en").filter((c) => c.group).map((c) => c.group)).size).toBe(1);
  });
  it("passes the same schema limits in English (alt text and summary lengths)", () => {
    for (const p of getProjects("en")) expect(projectSchema.safeParse(p).success, p.slug).toBe(true);
  });
  it("applyTranslation only replaces text, never links or images, and merges gallery alts by position", () => {
    const base = { title: "A", summary: "x", liveUrl: "https://a.dev", image: "/projects/a.png", gallery: [{ image: "/projects/b.png", alt: "b" }, { image: "/projects/c.png", alt: "c" }] };
    const out = applyTranslation(base, { summary: "y", liveUrl: "https://evil.dev", image: "/projects/z.png", gallery: [{ alt: "B" }] });
    expect(out).toEqual({ ...base, summary: "y", gallery: [{ image: "/projects/b.png", alt: "B" }, { image: "/projects/c.png", alt: "c" }] });
  });
});

describe("English page", () => {
  const projects = getProjects("en");
  const html = (node: React.ReactNode) => renderToStaticMarkup(<I18nProvider lang="en">{node}</I18nProvider>);

  it("navigation and keycap labels are English", () => {
    expect(navItems(true, true, "en").map((n) => n.label)).toEqual(["Projects", "Experience", "Certificates", "Contact"]);
    const hero = html(<Hero projects={projects} lang="en" />);
    expect(hero).toContain("Hi, I&#x27;m");
    expect(hero).toContain("Open to internships");
    expect(hero).toContain("View projects");
    expect(hero).not.toContain("Terbuka untuk magang");
    expect(hero).toMatch(/keycap-sub">History</);
  });
  it("ticker counts use the English words", () => {
    expect(tickerItems({ stack: ["A"], projects: 5, certificates: 8 }, "en")).toEqual(["Open to internships", "A", "5 projects", "8 certificates"]);
    expect(tickerItems({ stack: ["A"], projects: 5, certificates: 8 })).toContain("5 proyek");
  });
  it("sections, cards and buttons are English", () => {
    const work = html(<Work projects={projects} lang="en" />);
    expect(work).toContain(">Projects</h2>");
    expect(work).toContain('aria-label="Featured projects"');
    expect(work).toContain("Live Demo");
    expect(work).toContain("Private");
    expect(work).toContain("5 images");
    expect(work).toContain('lang="en"');
    expect(work).not.toContain("Demo Langsung");
    const card = html(<ul><ProjectCard project={projects.find((p) => p.gallery)!} lang="en" /></ul>);
    expect(card).toMatch(/aria-label="Open image 1 of 5: /);
  });
  it("experience, certificates, contact and footer are English", () => {
    const exp = html(<Experience entries={getExperience("en")} certificates={getCertificates("en")} lang="en" />);
    expect(exp).toContain(">Experience</h2>");
    expect(exp).toContain("View certificate");
    expect(html(<Certificates entries={getCertificates("en")} lang="en" />)).toContain(">Certificates</h2>");
    expect(html(<Certificates entries={getCertificates("en")} lang="en" />)).toContain("5 certificates");
    const contact = html(<Contact lang="en" />);
    expect(contact).toContain("Open to internships and collaboration.");
    expect(html(<Footer lang="en" />)).toContain("Back to top");
  });
  it("dates use the page language", () => {
    expect(monthYear("2026-03")).toBe("Maret 2026");
    expect(monthYear("2026-03", "en")).toBe("March 2026");
    const soft = getCertificates("en").filter((c) => c.group);
    expect(issuedRange(soft, "en")).toBe("March – May 2026");
    expect(issuedRange(soft)).toBe("Maret – Mei 2026");
  });
  it("the header offers both languages and marks the current one", () => {
    const header = html(<Header hasExperience hasCertificates lang="en" />);
    expect(header).toContain('aria-label="Language"');
    expect(header).toMatch(/<a href="\/" lang="id" hrefLang="id"[^>]*aria-label="Switch language to Bahasa Indonesia"/i);
    expect(header).toMatch(/<a href="\/en"[^>]*aria-current="true"[^>]*>EN<\/a>/);
    const id = renderToStaticMarkup(<LanguageSwitch lang="id" />);
    expect(id).toMatch(/<a href="\/"[^>]*aria-current="true"[^>]*>ID<\/a>/);
    expect(id).toMatch(/<a href="\/en"[^>]*>EN<\/a>/);
  });
  it("the 404 page speaks English and links to /en", () => {
    const nf = renderToStaticMarkup(<NotFoundPage lang="en" />);
    expect(nf).toContain("Page not found");
    expect(nf).toMatch(/<a href="\/en"[^>]*>Back to the portfolio<\/a>/);
    expect(nf).toMatch(/<a href="\/en\/#work"[^>]*>View projects<\/a>/);
  });
  it("English meta text is English", () => {
    expect(getDict("en").meta.title).toBe("Muhamad Naufal Nazih — Portfolio");
    expect(getDict("en").skip).toBe("Skip to content");
  });
});

describe("source files", () => {
  it("Indonesian stays the default for components rendered without a language", () => {
    const html = renderToStaticMarkup(<Footer />);
    expect(html).toContain("Kembali ke atas");
    expect(readFileSync(new URL("../next.config.ts", import.meta.url), "utf8")).toContain('destination: "/id"');
  });
});
