import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { getProjects } from "../src/lib/content";
import { navItems } from "../src/lib/site";
import { Work } from "../src/components/Work";
import { Experience } from "../src/components/Experience";
import { Certificates } from "../src/components/Certificates";
import { Contact } from "../src/components/Contact";
import { ProjectCard, STATUS_TEXT } from "../src/components/ProjectCard";
import type { Project } from "../src/lib/schema";

describe("page sections", () => {
  it("Work lists every project without client JS", () => {
    const projects = getProjects();
    const html = renderToStaticMarkup(<Work projects={projects} />);
    for (const p of projects) expect(html).toContain(p.title);
    expect(html).not.toContain("<script");
  });
  it("does not render an empty stack line", () => {
    const html = renderToStaticMarkup(<Work projects={getProjects().filter((p) => p.stack.length === 0)} />);
    expect(html).not.toContain("Tech stack");
  });
  it("navItems hides empty sections", () => {
    expect(navItems(false, false).map((n) => n.label)).toEqual(["Work", "Contact"]);
    expect(navItems(true, true).map((n) => n.label)).toEqual(["Work", "Experience", "Certificates", "Contact"]);
  });
  it("Experience and Certificates render nothing when empty", () => {
    expect(renderToStaticMarkup(<Experience entries={[]} certificates={[]} />)).toBe("");
    expect(renderToStaticMarkup(<Certificates entries={[]} />)).toBe("");
  });
  it("Experience lists an entry's highlights as bullets and omits the list when there are none", () => {
    const base = { slug: "x", role: "Role", org: "Org", period: "2026", summary: "Summary.", order: 0 };
    const withList = renderToStaticMarkup(
      <Experience entries={[{ ...base, highlights: ["First point.", "Second point."] }]} certificates={[]} />,
    );
    expect(withList).toContain("<li>First point.</li>");
    expect(withList).toContain("<li>Second point.</li>");
    expect(renderToStaticMarkup(<Experience entries={[base]} certificates={[]} />)).not.toContain("<ul");
  });
  it("Contact has mailto, LinkedIn, GitHub", () => {
    const html = renderToStaticMarkup(<Contact />);
    expect(html).toContain("mailto:muhamadnaufalnazih@gmail.com");
    expect(html).toContain("linkedin.com/in/muhamad-naufal-nazih-59328b312");
    expect(html).toContain("github.com/MuhamadNaufal67");
  });
});

describe("ProjectCard screenshot", () => {
  const plain: Project = {
    slug: "demo",
    title: "Demo",
    reelName: "DEMO",
    summary: "Short summary.",
    stack: [],
    status: "demo",
    liveUrl: "https://example.vercel.app",
    order: 1,
  };
  const withShot: Project = { ...plain, image: "/projects/demo.png", imageAlt: "Landing page of Demo with a sign-in button" };
  const card = (p: Project) => renderToStaticMarkup(<ul><ProjectCard project={p} /></ul>);

  it("renders an <img> with the alt text when the project has an image", () => {
    const html = card(withShot);
    expect(html).toMatch(/<img[^>]*alt="Landing page of Demo with a sign-in button"/);
    expect(html).toMatch(/<img[^>]*loading="lazy"/);
    expect(html).toContain("data-project-shot");
  });
  it("adds a mouse-only link over the image: not focusable, hidden from assistive tech", () => {
    const link = card(withShot).match(/<a[^>]*tabindex="-1"[^>]*>/)?.[0] ?? "";
    expect(link).toContain('href="https://example.vercel.app"');
    expect(link).toContain('aria-hidden="true"');
    expect(link).toContain('rel="noopener noreferrer"');
    // the keyboard path stays the Live Demo button
    expect(card(withShot)).toMatch(/<a href="https:\/\/example.vercel.app"[^>]*>Live Demo<\/a>/);
  });
  it("keeps the alt text readable: the image is not inside the aria-hidden link", () => {
    expect(card(withShot)).not.toMatch(/aria-hidden="true"[^>]*>\s*<img/);
  });
  it("renders no image and no image link without an image", () => {
    const html = card(plain);
    expect(html).not.toContain("<img");
    expect(html).not.toContain("data-project-shot");
    expect(html).not.toContain('tabindex="-1"');
  });
});

describe("Work grouping", () => {
  const projects = getProjects();
  const html = renderToStaticMarkup(<Work projects={projects} />);
  const titles = (fragment: string) => [...fragment.matchAll(/<h3[^>]*>(.*?)<\/h3>/g)].map((m) => m[1]);

  it("features projects with a screenshot and keeps content order in both lists", () => {
    const [, afterFeatured = ""] = html.split('aria-label="Featured projects"');
    const [featuredPart, morePart = ""] = afterFeatured.split('aria-label="More projects"');
    expect(titles(featuredPart)).toEqual(projects.filter((p) => p.image).map((p) => p.title));
    expect(titles(morePart)).toEqual(projects.filter((p) => !p.image).map((p) => p.title));
  });
  it("labels every card's status in words", () => {
    for (const p of projects) expect(html).toContain(STATUS_TEXT[p.status]);
  });
  it("uses a single list when no project has a screenshot", () => {
    const plain = projects.map(({ image: _i, imageAlt: _a, ...p }) => p);
    const h = renderToStaticMarkup(<Work projects={plain} />);
    expect(h).not.toContain("Featured projects");
    expect(h).toContain('aria-label="Projects"');
    for (const p of plain) expect(h).toContain(p.title);
  });
});

describe("header and footer", () => {
  it("header keeps every nav item and styles Contact as the call to action", async () => {
    const { Header } = await import("../src/components/Header");
    const html = renderToStaticMarkup(<Header hasExperience={false} hasCertificates={false} />);
    expect(html).toMatch(/<a href="#work"[^>]*>Work<\/a>/);
    expect(html).toMatch(/<a href="#contact"[^>]*bg-accent[^>]*>Contact<\/a>/);
  });
  it("footer icon links have accessible names and decorative icons", async () => {
    const { Footer } = await import("../src/components/Footer");
    const html = renderToStaticMarkup(<Footer />);
    for (const name of ["GitHub", "LinkedIn", "Email"]) expect(html).toContain(`aria-label="${name}"`);
    expect(html).toContain('href="mailto:muhamadnaufalnazih@gmail.com"');
    expect(html).toMatch(/<a href="#top"[^>]*>.*Back to top<\/a>/);
    expect(html.match(/<svg[^>]*>/g)?.every((s) => s.includes('aria-hidden="true"'))).toBe(true);
  });
  it("contact shows the email as text and links both profiles", () => {
    const html = renderToStaticMarkup(<Contact avatarSrc={null} />);
    // the visible address may only wrap after the @
    expect(html).toContain(">muhamadnaufalnazih<wbr/>@gmail.com</span>");
    expect(html).toMatch(/<a[^>]*href="https:\/\/www\.linkedin\.com[^"]*"[^>]*>.*LinkedIn<\/a>/);
    expect(html).toMatch(/<a[^>]*href="https:\/\/github\.com\/MuhamadNaufal67"[^>]*>.*GitHub<\/a>/);
  });
});

describe("mobile", () => {
  it("on phones the header is just the name and one no-JS Menu holding every link, Contact included", async () => {
    const { Header } = await import("../src/components/Header");
    for (const [exp, certs, labels] of [
      [false, false, ["Work", "Contact"]],
      [true, true, ["Work", "Experience", "Certificates", "Contact"]],
    ] as const) {
      const html = renderToStaticMarkup(<Header hasExperience={exp} hasCertificates={certs} />);
      expect(html).toMatch(/<details data-mobile-menu="true"[^>]*><summary[^>]*>Menu<\/summary>/);
      const menu = html.slice(html.indexOf("<details"), html.indexOf("</details>"));
      for (const label of labels) expect(menu).toContain(`>${label}</a>`);
      // every inline link (Contact too) is hidden below sm; the menu is hidden from sm up
      expect(html.match(/<li class="hidden sm:block">/g)).toHaveLength(labels.length);
      expect(html).toContain('<li class="sm:hidden">');
    }
  });
  it("lets the full name shrink (truncate) rather than push the row wider than the screen", async () => {
    const { Header } = await import("../src/components/Header");
    const html = renderToStaticMarkup(<Header hasExperience={false} hasCertificates={true} />);
    expect(html).toMatch(/<a href="#top" class="[^"]*min-w-0[^"]*"><span class="truncate">Muhamad Naufal Nazih<\/span><\/a>/);
    expect(html).not.toContain("whitespace-nowrap");
  });
  it("gives every header, footer, project and terminal control a 44px touch height", async () => {
    const { Header } = await import("../src/components/Header");
    const { Footer } = await import("../src/components/Footer");
    const { ProjectButtons } = await import("../src/components/ProjectButtons");
    const html = [
      renderToStaticMarkup(<Header hasExperience={false} hasCertificates={false} />),
      renderToStaticMarkup(<Footer />),
      renderToStaticMarkup(<ProjectButtons project={{ status: "live", liveUrl: "https://a.vercel.app", repoUrl: "https://github.com/a/b" }} />),
    ].join("");
    const anchors = html.match(/<a [^>]*>/g) ?? [];
    expect(anchors.length).toBeGreaterThan(5);
    for (const a of anchors) expect(a, a).toMatch(/(?<![\w-])(min-)?h-11(?![\w-])/);
  });
});

describe("Certificates grid", () => {
  it("renders every certificate in a fixed 1280:905 frame without cropping", async () => {
    const { getCertificates } = await import("../src/lib/content");
    const certificates = getCertificates();
    const html = renderToStaticMarkup(<Certificates entries={certificates} />);
    expect(html.match(/data-certificate="true"/g)).toHaveLength(certificates.length);
    expect(html.match(/aspect-\[1280\/905\]/g)).toHaveLength(certificates.length);
    const imgs = html.match(/<img [^>]*>/g) ?? [];
    expect(imgs).toHaveLength(certificates.length);
    for (const img of imgs) expect(img).toContain("object-contain");
    for (const c of certificates) expect(html).toContain(`alt="${c.title.replace(/'/g, "&#x27;")}"`);
  });
  it("gives every card a details button and keeps the dialog out of the markup until it is opened", async () => {
    const { getCertificates } = await import("../src/lib/content");
    const certificates = getCertificates();
    const html = renderToStaticMarkup(<Certificates entries={certificates} />);
    expect(html.match(/aria-haspopup="dialog"/g)).toHaveLength(certificates.length);
    expect(html.match(/View details<span class="sr-only"> for /g)).toHaveLength(certificates.length);
    expect(html).not.toContain("<dialog");
  });
  it("centres a short last row instead of leaving it on the left", async () => {
    const { getCertificates } = await import("../src/lib/content");
    const html = renderToStaticMarkup(<Certificates entries={getCertificates()} />);
    expect(html).toMatch(/<ul class="flex flex-wrap justify-center/);
  });
});

describe("ProjectCard role", () => {
  const p: Project = {
    slug: "demo",
    title: "Demo",
    reelName: "DEMO",
    summary: "Short summary.",
    stack: [],
    status: "repo",
    repoUrl: "https://github.com/a/b",
    order: 1,
  };
  const card = (project: Project) => renderToStaticMarkup(<ul><ProjectCard project={project} /></ul>);
  it("shows the role under the title when set", () => {
    const html = card({ ...p, role: "Backend developer" });
    expect(html).toMatch(/<h3[^>]*>Demo<\/h3><p data-role="true"[^>]*><span[^>]*>Role:<\/span> Backend developer<\/p>/);
  });
  it("renders nothing extra without a role", () => {
    expect(card(p)).not.toContain("data-role");
  });
  it("no project has a role yet, so nothing is invented", () => {
    for (const project of getProjects()) expect(project.role, project.slug).toBeUndefined();
  });
});
