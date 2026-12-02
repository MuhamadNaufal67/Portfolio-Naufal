import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { getCertificates, getProjects } from "../src/lib/content";
import { DecryptTerminal, NAME_KEYS } from "../src/components/DecryptTerminal";
import { DecryptKey } from "../src/components/TerminalPanel";
import { Hero, CORE_STACK } from "../src/components/Hero";
import { Ticker, tickerItems } from "../src/components/Ticker";
import type { Phase } from "../src/lib/reel";

const projects = getProjects();
const links = [
  { label: "Work", href: "#work" },
  { label: "Certs", href: "#certificates" },
  { label: "Contact", href: "#contact" },
];

describe("hero machine (server render, before JS)", () => {
  const html = renderToStaticMarkup(<DecryptTerminal projects={projects} links={links} />);

  it("wraps the terminal in the machine case", () => {
    expect(html).toContain('data-machine="true"');
    expect(html).toMatch(/class="machine-bezel[^"]*"><div data-phase="static" class="terminal/);
  });
  it("shows the name keys as decoration only: hidden from assistive tech, not focusable", () => {
    const deco = html.match(/<div aria-hidden="true" class="grid grid-cols-6[^"]*">(.*?)<\/div>/)?.[1] ?? "";
    expect(deco.match(/data-letter-key=/g)).toHaveLength(NAME_KEYS.length);
    expect(deco).not.toMatch(/<(a|button)\b/);
    expect(deco).not.toContain("tabindex");
  });
  it("makes the link keys real anchors, so they work without JS", () => {
    for (const l of links) expect(html).toMatch(new RegExp(`<a href="${l.href}" data-link-key="true" class="keycap keycap-link">${l.label}</a>`));
    expect(html).toContain('aria-label="Machine shortcuts"');
  });
  it("renders the Decrypt key only once JS runs (nothing to press without it)", () => {
    expect(html).not.toContain("decrypt-key");
    expect(html).toContain("all projects are listed in the Work section below");
  });
  it("uses the external controls mode: no Decrypt button inside the screen", () => {
    expect(html).not.toContain("decrypt-btn");
  });
});

describe("DecryptKey as a keycap", () => {
  const key = (phase: Phase) => renderToStaticMarkup(<DecryptKey phase={phase} onPress={() => {}} variant="keycap" />);
  it("is a real button with a stable accessible name", () => {
    for (const phase of ["idle", "spinning", "locked", "printed"] as Phase[]) {
      expect(key(phase)).toMatch(/^<button type="button"[^>]*aria-label="Decrypt a random project"[^>]*class="keycap keycap-go decrypt-key"/);
    }
  });
  it("stays focusable while busy (aria-disabled, never disabled) and drops the hint", () => {
    for (const phase of ["spinning", "locked"] as Phase[]) {
      const b = key(phase);
      expect(b).toContain('aria-disabled="true"');
      expect(b).not.toMatch(/\sdisabled(=|\s|>)/);
      expect(b).toContain("Decrypting…");
      expect(b).not.toContain("data-hint");
    }
  });
  it("labels idle and printed states and shows the ↵ hint (hidden from assistive tech)", () => {
    expect(key("idle")).toContain(">Decrypt</span>");
    expect(key("printed")).toContain(">Decrypt again</span>");
    expect(key("idle")).toMatch(/<span aria-hidden="true" data-hint="true" class="press-hint keycap-hint">↵<\/span>/);
  });
});

describe("ticker", () => {
  it("lists only facts already on the page, with counts taken from the data", () => {
    const items = tickerItems({ stack: CORE_STACK, projects: projects.length, certificates: getCertificates().length });
    expect(items).toEqual([
      "Open to internships",
      ...CORE_STACK,
      `${projects.length} projects`,
      `${getCertificates().length} certificates`,
    ]);
  });
  it("drops counts that are zero and uses the singular for one", () => {
    expect(tickerItems({ stack: [], projects: 1, certificates: 0 })).toEqual(["Open to internships", "1 project"]);
  });
  it("gives screen readers one sentence and hides the moving copies", () => {
    const html = renderToStaticMarkup(<Ticker items={["A", "B"]} />);
    expect(html).toContain('<p class="sr-only">A, B.</p>');
    const rows = html.match(/<ul class="ticker-row" aria-hidden="true" data-copy="\d">/g) ?? [];
    expect(rows).toHaveLength(4);
  });
  it("is part of the hero", () => {
    expect(renderToStaticMarkup(<Hero projects={projects} />)).toContain('data-ticker="true"');
  });
});

describe("machine styles", () => {
  const css = readFileSync(new URL("../src/app/globals.css", import.meta.url), "utf8");
  const reduced = css.slice(css.lastIndexOf("@media (prefers-reduced-motion: reduce)"));
  it("keeps every keycap at least 44px tall", () => {
    expect(css).toMatch(/\.keycap \{[^}]*min-height: 44px;/);
  });
  it("turns off key travel and stops the ticker with reduced motion", () => {
    expect(reduced).toMatch(/\.keycap,[^{]*\{\s*translate: none;/);
    expect(reduced).toMatch(/\.ticker-row:not\(\[data-copy="1"\]\) \{\s*display: none;/);
    expect(css).toMatch(/@media \(prefers-reduced-motion: no-preference\) \{\s*\.ticker-track \{\s*animation: ticker-run/);
  });
  it("tilts the machine in 3D but keeps the keys flat on their deck (so clicks land on the key)", () => {
    expect(css).toMatch(/\.machine \{[^}]*transform: rotateX\(/);
    expect(css).toMatch(/\.machine \{[^}]*transform-style: preserve-3d;/);
    const deck = css.match(/\.machine-deck \{[^}]*\}/)?.[0] ?? "";
    expect(deck).toContain("rotateX(var(--deck-slope");
    expect(deck).not.toMatch(/transform-style:\s*preserve-3d/);
  });
  it("never lets the tilted machine cause sideways scrolling", () => {
    expect(css).toMatch(/\.hero-backdrop \{[^}]*overflow-x: clip;/);
  });
  it("applies hover effects only on devices that can hover", () => {
    const hover = css.slice(css.indexOf(".keycap-dark"));
    expect(hover).toMatch(/@media \(hover: hover\) \{\s*\.keycap:hover/);
  });
});
