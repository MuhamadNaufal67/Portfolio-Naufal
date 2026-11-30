import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { getProjects } from "../src/lib/content";
import { contrastRatio, tokens } from "../src/lib/tokens";
import type { Phase } from "../src/lib/reel";
import { GHOST_TEXT, STATUS_LABEL, TerminalPanel, settledCount } from "../src/components/TerminalPanel";

const project = getProjects().find((p) => p.reelName.includes(" ")) ?? getProjects()[0];
const noop = () => {};
const all = getProjects();
const render = (phase: Phase, display: string, ready = true, current: typeof project = project) =>
  renderToStaticMarkup(
    <TerminalPanel
      ready={ready}
      phase={phase}
      display={display}
      project={phase === "idle" ? null : current}
      counter="1/5 projects"
      onPress={noop}
      projects={all}
    />,
  );
const tags = (html: string, kind: string) => html.match(new RegExp(`<article[^>]*data-receipt="${kind}"[^>]*>`, "g")) ?? [];
const liveRegion = (html: string) => html.match(/<p class="sr-only" aria-live="polite">(.*?)<\/p>/)?.[1] ?? null;

describe("settledCount", () => {
  it("settles nothing while spinning", () => {
    expect(settledCount("spinning", "X#Q9", "ABCD")).toBe(0);
  });
  it("counts the matching prefix while locking", () => {
    expect(settledCount("locked", "AB#Q", "ABCD")).toBe(2);
    expect(settledCount("locked", "ABCD", "ABCD")).toBe(4);
  });
  it("treats idle and printed as fully settled", () => {
    expect(settledCount("printed", "ABCD", "ABCD")).toBe(4);
    expect(settledCount("idle", "", "")).toBe(0);
  });
});

describe("terminal status", () => {
  it("shows a text label for every phase", () => {
    for (const phase of ["idle", "spinning", "locked", "printed"] as Phase[]) {
      const html = render(phase, phase === "idle" ? "" : project.reelName);
      expect(html).toContain(`data-phase="${phase}"`);
      expect(html).toMatch(new RegExp(`<span aria-hidden="true" data-status="true"[^>]*>.*?${STATUS_LABEL[phase]}</span>`));
    }
  });
  it("keeps the status label out of the live region", () => {
    for (const phase of ["idle", "spinning", "locked", "printed"] as Phase[]) {
      const live = liveRegion(render(phase, project.reelName)) ?? "";
      for (const label of Object.values(STATUS_LABEL)) expect(live).not.toContain(label);
    }
    expect(liveRegion(render("printed", project.reelName))).toContain(project.title);
  });
  it("hides the status chip in the no-JS fallback", () => {
    const html = render("idle", "", false);
    expect(html).not.toContain("data-status");
    expect(html).toContain("all projects are listed in the Work section below");
  });
});

describe("reel characters", () => {
  it("colors scrambled characters with the terminal muted token, not opacity", () => {
    const html = render("spinning", "X#Q9");
    expect(html.match(/data-char="scrambled" class="text-term-muted"/g)).toHaveLength(4);
    expect(html).not.toMatch(/data-char="[a-z]+" class="[^"]*opacity/);
  });
  it("colors settled characters with the accent token while locking", () => {
    const target = project.reelName;
    const display = target.slice(0, 3) + "#".repeat(target.length - 3);
    const html = render("locked", display);
    expect(html.match(/data-char="settled" class="text-term-accent"/g)).toHaveLength(2);
    expect(html).toContain('data-char="fresh" class="text-term-accent"');
  });
  it("keeps terminal text colors at >= 4.5:1 on the terminal background", () => {
    for (const c of [tokens.termMuted, tokens.termAccent, tokens.termAmber, tokens.termText]) {
      expect(contrastRatio(c, tokens.termBg)).toBeGreaterThanOrEqual(4.5);
    }
  });
  it("uses only terminal color tokens inside the panel", () => {
    for (const phase of ["idle", "spinning", "locked", "printed"] as Phase[]) {
      const html = render(phase, project.reelName);
      expect(html).not.toMatch(/(?<![\w-])(text|bg|border)-(muted|text|surface|bg|border|accent-text)(?![\w-])/);
    }
  });
});

describe("idle ghost text", () => {
  it("shows a hidden-from-AT hint after the prompt while idle", () => {
    const html = render("idle", "");
    expect(html).toMatch(new RegExp(`<span aria-hidden="true" data-ghost="true"[^>]*>${GHOST_TEXT}</span>`));
    expect(html).toContain('<span class="sr-only">Waiting for input</span>');
  });
  it("disappears once decryption starts", () => {
    for (const phase of ["spinning", "locked", "printed"] as Phase[]) {
      expect(render(phase, project.reelName)).not.toContain(GHOST_TEXT);
    }
  });
  it("is not rendered in the no-JS fallback", () => {
    expect(render("idle", "", false)).not.toContain(GHOST_TEXT);
  });
});

describe("receipt slot", () => {
  it("reserves space with one invisible, aria-hidden sizer per project in every phase", () => {
    for (const phase of ["idle", "spinning", "locked", "printed"] as Phase[]) {
      const sizers = tags(render(phase, project.reelName), "sizer");
      expect(sizers).toHaveLength(all.length);
      for (const t of sizers) {
        expect(t).toContain('aria-hidden="true"');
        expect(t).toContain("invisible");
      }
    }
  });
  it("shows an empty placeholder until a result prints", () => {
    for (const phase of ["idle", "spinning", "locked"] as Phase[]) {
      const html = render(phase, project.reelName);
      expect(html).toContain('data-receipt="empty"');
      expect(tags(html, "live")).toHaveLength(0);
    }
  });
  it("shows exactly one visible receipt for the printed project", () => {
    for (const p of all) {
      const html = render("printed", p.reelName, true, p);
      const live = tags(html, "live");
      expect(live).toHaveLength(1);
      expect(live[0]).not.toContain("aria-hidden");
      expect(live[0]).not.toContain("invisible");
      expect(html).not.toContain('data-receipt="empty"');
      expect(liveRegion(html)).toBe(`${p.title}: ${p.summary}`);
    }
  });
  it("is not rendered in the no-JS fallback", () => {
    expect(render("idle", "", false)).not.toContain("data-receipt");
  });
});

describe("decrypt button", () => {
  const button = (html: string) => html.match(/<button[^>]*>.*?<\/button>/)?.[0] ?? "";
  it("stays focusable while busy: aria-disabled, never the disabled attribute", () => {
    for (const phase of ["spinning", "locked"] as Phase[]) {
      const b = button(render(phase, project.reelName));
      expect(b).toContain('aria-disabled="true"');
      expect(b).not.toMatch(/\sdisabled(=|\s|>)/);
      expect(b).toContain("Decrypting…");
    }
    for (const phase of ["idle", "printed"] as Phase[]) {
      expect(button(render(phase, project.reelName))).not.toContain("aria-disabled");
    }
  });
  it("shows the keyboard hint only when a press is possible, hidden from assistive tech", () => {
    expect(render("idle", "")).toMatch(/<span aria-hidden="true" data-hint="true"[^>]*>↵ enter<\/span>/);
    expect(render("printed", project.reelName)).toContain("data-hint");
    expect(render("spinning", project.reelName)).not.toContain("data-hint");
  });
});

describe("receipt print animation", () => {
  const css = readFileSync(new URL("../src/app/globals.css", import.meta.url), "utf8");
  const ms = (re: RegExp) => [...css.matchAll(re)].map((m) => Number(m[1]));

  it("animates only the live receipt, never the invisible sizers", () => {
    const html = render("printed", project.reelName);
    expect(html).toMatch(/data-receipt="live" class="[^"]*receipt-live/);
    expect(html).not.toMatch(/data-receipt="sizer" class="[^"]*receipt-live/);
  });
  it("finishes in under 600ms", () => {
    const feed = ms(/\.receipt-live \{\s*animation: receipt-feed (\d+)ms/g);
    const line = ms(/\.receipt-live > \* \{\s*animation: receipt-line (\d+)ms/g);
    const delays = ms(/\.receipt-live > :nth-child\(\d\) \{\s*animation-delay: (\d+)ms/g);
    expect(feed).toHaveLength(1);
    expect(line).toHaveLength(1);
    expect(delays.length).toBeGreaterThan(0);
    expect(Math.max(feed[0], Math.max(...delays) + line[0])).toBeLessThan(600);
  });
  it("is switched off with prefers-reduced-motion", () => {
    const reduced = css.slice(css.indexOf("@media (prefers-reduced-motion: reduce)"));
    expect(reduced).toMatch(/\.receipt-live,\s*\.receipt-live > \* \{\s*animation: none !important;/);
    expect(reduced).toMatch(/\.decrypt-btn,[^{]*\{\s*transform: none;/);
  });
});

describe("receipt height lock is desktop-only", () => {
  const classOf = (tag: string) => tag.match(/class="([^"]*)"/)?.[1].split(" ") ?? [];
  it("hides the sizers and the empty frame below lg, shows them from lg up", () => {
    for (const phase of ["idle", "spinning", "locked", "printed"] as Phase[]) {
      const html = render(phase, project.reelName);
      for (const t of tags(html, "sizer")) expect(classOf(t)).toEqual(expect.arrayContaining(["hidden", "lg:block", "invisible"]));
      const empty = html.match(/<div[^>]*data-receipt="empty"[^>]*>/)?.[0];
      if (empty) expect(classOf(empty)).toEqual(expect.arrayContaining(["hidden", "lg:block"]));
    }
  });
  it("keeps the printed receipt visible at every width", () => {
    const [live] = tags(render("printed", project.reelName), "live");
    expect(live).toBeDefined();
    expect(classOf(live ?? "")).not.toContain("hidden");
  });
  it("adds the slot's top margin on small screens only once a receipt is printed", () => {
    const slot = (phase: Phase) => classOf(render(phase, project.reelName).match(/<div data-receipt-slot[^>]*>/)?.[0] ?? "");
    expect(slot("idle")).not.toContain("mt-6");
    expect(slot("printed")).toContain("mt-6");
    expect(slot("idle")).toContain("lg:mt-6");
  });
});
