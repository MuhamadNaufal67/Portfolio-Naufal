import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { getProjects } from "../src/lib/content";
import { navItems } from "../src/lib/site";
import { Work } from "../src/components/Work";
import { Experience } from "../src/components/Experience";
import { Certificates } from "../src/components/Certificates";
import { Contact } from "../src/components/Contact";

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
  it("Contact has mailto, LinkedIn, GitHub", () => {
    const html = renderToStaticMarkup(<Contact />);
    expect(html).toContain("mailto:muhamadnaufalnazih@gmail.com");
    expect(html).toContain("linkedin.com/in/muhamad-naufal-nazih-59328b312");
    expect(html).toContain("github.com/MuhamadNaufal67");
  });
});
