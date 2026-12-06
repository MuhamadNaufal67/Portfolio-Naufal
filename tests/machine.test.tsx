import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { getCertificates, getProjects } from "../src/lib/content";
import { DecryptTerminal, MACHINE_KEYS, SLICE_COUNT } from "../src/components/DecryptTerminal";
import { DecryptKey, TerminalPanel } from "../src/components/TerminalPanel";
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
    expect(html).toContain(">naufal / portfolio.exe</span>");
  });
  it("builds the solid model: monitor front, a stack of body slices, side wedge, lip and a sloped deck", () => {
    for (const part of ["machine-monitor", "machine-spacer", "machine-vents", "machine-face-side", "machine-face-lip", "machine-deck"]) {
      expect(html, part).toContain(`class="${part}`);
    }
    for (const face of ["machine-vents", "machine-face-side", "machine-face-lip", "machine-spacer"]) {
      expect(html, face).toMatch(new RegExp(`<div aria-hidden="true" class="${face}"`));
    }
    // the body behind the face is a few slices (each one a composited layer: keep the count small)
    const slices = [...html.matchAll(/<i aria-hidden="true" class="machine-slice" style="--i:(\d+);--n:(\d+)"/g)];
    expect(slices.map((m) => Number(m[1]))).toEqual(Array.from({ length: SLICE_COUNT }, (_, i) => i + 1));
    expect(SLICE_COUNT).toBeLessThanOrEqual(16);
    expect(new Set(slices.map((m) => Number(m[2])))).toEqual(new Set([SLICE_COUNT]));
    expect(html).not.toContain("machine-face-top");
  });
  it("spells PORTFOLIO on the keyboard, in order", () => {
    expect(MACHINE_KEYS.map((k) => k.ch).join("")).toBe("PORTFOLIO");
    const letters = [...html.matchAll(/data-letter-key="([A-Z])"/g)].map((m) => m[1]).join("");
    expect(letters).toBe("PORTFOLIO");
  });
  it("keeps keys without a link as decoration: hidden from assistive tech, not focusable", () => {
    const deco = [...html.matchAll(/<span aria-hidden="true" data-letter-key="[A-Z]"[^>]*>/g)];
    expect(deco).toHaveLength(MACHINE_KEYS.length - links.length);
  });
  it("makes link keys real anchors named by their small label, so they work without JS", () => {
    for (const l of links) {
      expect(html).toMatch(
        new RegExp(`<a href="${l.href}" data-letter-key="[A-Z]" data-link-key="true" class="keycap keycap-letter[^"]*"><span aria-hidden="true" class="keycap-char">[A-Z]</span><span class="keycap-sub">${l.label}</span></a>`),
      );
    }
    expect(html).toContain('aria-label="Machine shortcuts"');
  });
  it("maps the links onto P, R and F", () => {
    const keyFor = (href: string) => html.match(new RegExp(`<a href="${href}" data-letter-key="([A-Z])"`))?.[1];
    expect([keyFor("#work"), keyFor("#certificates"), keyFor("#contact")]).toEqual(["P", "R", "F"]);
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
    expect(deck).toContain("rotateX(var(--theta))");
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

describe("machine welcome screen and scaling", () => {
  const greeting = { title: "Hi, I'm Naufal.", line: "Information Systems · Telkom University Jakarta" };
  const panel = (phase: Phase, display = "") =>
    renderToStaticMarkup(
      <TerminalPanel ready phase={phase} display={display} project={phase === "idle" ? null : projects[0]} counter="1/5 projects" onPress={() => {}} projects={projects} controls="external" greeting={greeting} />,
    );

  it("greets like a console while idle, hidden from assistive tech (the page heading says it)", () => {
    const html = panel("idle");
    expect(html).toMatch(/<span aria-hidden="true" data-greeting="true"[^>]*>Hi, I&#x27;m Naufal\.<\/span>/);
    expect(html).toMatch(/<p aria-hidden="true" data-greeting-line="true"[^>]*>Information Systems · Telkom University Jakarta<\/p>/);
    expect(html).toMatch(/<p aria-hidden="true" data-receipt="hint"[^>]*>Press .*DECRYPT ↵.* to pull a\s+random project\.<\/p>/);
    expect(html).not.toContain("data-ghost");
    expect(html).toContain('<span class="sr-only">Waiting for input</span>');
  });
  it("swaps the greeting for the reel, the counter and the receipt once decrypting starts", () => {
    for (const phase of ["spinning", "locked", "printed"] as Phase[]) {
      const html = panel(phase, projects[0].reelName);
      expect(html).not.toContain("data-greeting");
      expect(html).toContain("data-counter");
      expect(html).not.toContain('data-receipt="hint"');
    }
    expect(panel("printed", projects[0].reelName)).toContain('data-receipt="live"');
  });
  it("keeps the inline terminal unchanged (no greeting there)", () => {
    const inline = renderToStaticMarkup(
      <TerminalPanel ready phase="idle" display="" project={null} counter="0/5 projects" onPress={() => {}} greeting={greeting} />,
    );
    expect(inline).not.toContain("data-greeting");
    expect(inline).toContain("data-ghost");
  });
  it("tells the CSS which phase the machine is in (the lamp lights while decrypting)", () => {
    const html = renderToStaticMarkup(<DecryptTerminal projects={projects} links={links} greeting={greeting} />);
    expect(html).toMatch(/data-machine="true" data-machine-phase="static" class="machine"/);
    const css = readFileSync(new URL("../src/app/globals.css", import.meta.url), "utf8");
    expect(css).toMatch(/\.machine\[data-machine-phase="spinning"\] \.machine-knob/);
  });
  it("scales the whole model with its container, not the viewport", () => {
    const css = readFileSync(new URL("../src/app/globals.css", import.meta.url), "utf8");
    expect(css).toMatch(/\.machine-stage \{[^}]*container: machine \/ inline-size;/);
    for (const v of ["--key-h", "--radius", "--depth", "--lip"]) {
      expect(css.includes(`${v}: clamp(`) && new RegExp(`${v}: clamp[(][^)]*cqi`).test(css), v).toBe(true);
    }
    expect(css).toMatch(/@container machine \(min-width: 470px\)/);
  });
});
