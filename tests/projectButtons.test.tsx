import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { ProjectButtons } from "../src/components/ProjectButtons";

const live = "https://example.vercel.app";
const repo = "https://github.com/MuhamadNaufal67/demo";

describe("ProjectButtons", () => {
  it("live: both buttons", () => {
    const html = renderToStaticMarkup(<ProjectButtons project={{ status: "live", liveUrl: live, repoUrl: repo }} />);
    expect(html).toContain("Live Demo");
    expect(html).toContain("Repo");
  });
  it("repo: Repo only", () => {
    const html = renderToStaticMarkup(<ProjectButtons project={{ status: "repo", repoUrl: repo }} />);
    expect(html).toContain("Repo");
    expect(html).not.toContain("Live Demo");
  });
  it("demo: Live Demo only", () => {
    const html = renderToStaticMarkup(<ProjectButtons project={{ status: "demo", liveUrl: live }} />);
    expect(html).toContain("Live Demo");
    expect(html).not.toContain(">Repo<");
  });
  it("private: no links", () => {
    const html = renderToStaticMarkup(<ProjectButtons project={{ status: "private" }} />);
    expect(html).not.toContain("<a");
  });
  it("external links are safe", () => {
    const html = renderToStaticMarkup(<ProjectButtons project={{ status: "live", liveUrl: live, repoUrl: repo }} />);
    expect(html.match(/rel="noopener noreferrer"/g)).toHaveLength(2);
    expect(html.match(/target="_blank"/g)).toHaveLength(2);
  });
});
