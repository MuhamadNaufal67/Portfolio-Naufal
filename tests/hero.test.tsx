import path from "node:path";
import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { getProjects } from "../src/lib/content";
import { Avatar, findAvatar } from "../src/components/Avatar";
import { PHOTO_ALT, Photo, findPhoto } from "../src/components/Photo";
import { CORE_STACK, Hero } from "../src/components/Hero";
import { Contact } from "../src/components/Contact";

const having = (...names: string[]) => (file: string) => names.includes(path.basename(file));

describe("avatar slot", () => {
  it("finds nothing when no file exists", () => {
    expect(findAvatar(having())).toBeNull();
  });
  it("finds avatar.webp when present", () => {
    expect(findAvatar(having("avatar.webp"))).toBe("/avatar.webp");
  });
  it("prefers png, then webp, then jpg", () => {
    expect(findAvatar(having("avatar.jpg", "avatar.webp", "avatar.png"))).toBe("/avatar.png");
    expect(findAvatar(having("avatar.jpg", "avatar.webp"))).toBe("/avatar.webp");
  });
  it("ignores other files", () => {
    expect(findAvatar(having("avatar.gif", "me.png", "photo.png"))).toBeNull();
  });
  it("renders nothing without a file", () => {
    expect(renderToStaticMarkup(<Avatar src={null} />)).toBe("");
  });
  it("renders a decorative image when a file exists", () => {
    const html = renderToStaticMarkup(<Avatar src="/avatar.png" />);
    expect(html).toContain('alt=""');
    expect(html).toContain("avatar.png");
  });
});

describe("photo slot", () => {
  it("finds nothing when no file exists", () => {
    expect(findPhoto(having())).toBeNull();
    expect(findPhoto(having("avatar.png"))).toBeNull();
  });
  it("prefers jpg, then webp, then png", () => {
    expect(findPhoto(having("photo.png", "photo.webp", "photo.jpg"))).toBe("/photo.jpg");
    expect(findPhoto(having("photo.png", "photo.webp"))).toBe("/photo.webp");
    expect(findPhoto(having("photo.png"))).toBe("/photo.png");
  });
  it("renders nothing without a file", () => {
    expect(renderToStaticMarkup(<Photo src={null} />)).toBe("");
  });
  it("renders an informative image when a file exists", () => {
    const html = renderToStaticMarkup(<Photo src="/photo.jpg" />);
    expect(PHOTO_ALT).toBe("Portrait of Muhamad Naufal Nazih");
    expect(html).toContain(`alt="${PHOTO_ALT}"`);
    expect(html).toContain("rounded-full");
  });
});

describe("hero without client JS", () => {
  const html = renderToStaticMarkup(<Hero projects={getProjects()} />);

  it("renders heading, bio and the no-JS terminal fallback", () => {
    // the heading is split over two lines (name in the display serif); its text is unchanged
    const h1 = html.match(/<h1[^>]*>(.*?)<\/h1>/)?.[1] ?? "";
    expect(h1.replace(/<br\/>/g, " ").replace(/<[^>]+>/g, "").replace(/&#x27;/g, "'")).toBe("Hi, I'm Naufal.");
    expect(h1).toMatch(/<span class="font-serif[^"]*italic[^"]*">Naufal\.<\/span>/);
    expect(html).toContain("Information Systems student at Telkom University Jakarta");
    expect(html).toContain("all projects are listed in the Work section below");
    expect(html).toContain('aria-live="polite"');
  });
  it("links the primary and secondary calls to action", () => {
    expect(html).toMatch(/<a href="#work"[^>]*>View work<\/a>/);
    expect(html).toMatch(/<a href="#contact"[^>]*>Contact<\/a>/);
  });
  it("lists the core stack", () => {
    expect([...CORE_STACK]).toEqual(["Laravel", "Django", "Next.js", "PostgreSQL"]);
    expect(html).toContain('aria-label="Core stack"');
    for (const s of CORE_STACK) expect(html).toContain(`>${s}</li>`);
  });
});

describe("avatar placement", () => {
  it("is never rendered in the hero", () => {
    expect(renderToStaticMarkup(<Hero projects={getProjects()} />)).not.toContain("data-avatar");
  });
  it("appears in Contact when a file exists", () => {
    const html = renderToStaticMarkup(<Contact avatarSrc="/avatar.webp" />);
    expect(html).toContain("data-avatar");
    expect(html).toContain("avatar.webp");
  });
  it("is hidden in Contact when no file exists", () => {
    expect(renderToStaticMarkup(<Contact avatarSrc={null} />)).not.toContain("data-avatar");
  });
});

describe("hero identity line", () => {
  it("names the second role under the full name", () => {
    const html = renderToStaticMarkup(<Hero projects={getProjects()} />);
    expect(html).toContain(">Muhamad Naufal Nazih</p>");
    expect(html).toContain(">Lab assistant · IS Security</p>");
  });
});
