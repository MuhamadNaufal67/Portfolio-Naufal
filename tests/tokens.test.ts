import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { contrastRatio, tokens } from "../src/lib/tokens";

const AA = 4.5;

describe("tokens", () => {
  it("uses the approved light palette", () => {
    expect(tokens).toEqual({
      bg: "#F4F7F3",
      surface: "#FFFFFF",
      border: "#D9E2DA",
      text: "#0F1A13",
      muted: "#4F6254",
      accent: "#3DDC84",
      onAccent: "#0A0D0B",
      accentText: "#0A7A3D",
      amberText: "#8A5200",
      amberBg: "#FFF4E0",
      amberBorder: "#E8C48A",
      termBg: "#0E1310",
      termText: "#D7E3D9",
      termMuted: "#8A9A8E",
      termAccent: "#3DDC84",
      termAmber: "#FFB454",
      termCard: "#0A0D0B",
      termBorder: "#1E2A21",
    });
  });

  it("computes the WCAG ratio", () => {
    expect(contrastRatio("#000000", "#FFFFFF")).toBeCloseTo(21, 1);
  });

  // Every text color paired with every background it is actually drawn on.
  const pairs: [name: string, fg: string, bg: string][] = [
    ["text on bg", tokens.text, tokens.bg],
    ["text on surface", tokens.text, tokens.surface],
    ["muted on bg", tokens.muted, tokens.bg],
    ["muted on surface", tokens.muted, tokens.surface],
    ["accentText on bg", tokens.accentText, tokens.bg],
    ["accentText on surface", tokens.accentText, tokens.surface],
    ["onAccent on accent (primary button)", tokens.onAccent, tokens.accent],
    ["amberText on amberBg (Private chip)", tokens.amberText, tokens.amberBg],
    ["termText on termBg", tokens.termText, tokens.termBg],
    ["termMuted on termBg", tokens.termMuted, tokens.termBg],
    ["termAccent on termBg", tokens.termAccent, tokens.termBg],
    ["termAmber on termBg", tokens.termAmber, tokens.termBg],
    ["termText on termCard (receipt)", tokens.termText, tokens.termCard],
    ["termMuted on termCard (receipt)", tokens.termMuted, tokens.termCard],
    ["termAccent on termCard (receipt links on hover)", tokens.termAccent, tokens.termCard],
    ["onAccent on termAccent (decrypt button)", tokens.onAccent, tokens.termAccent],
  ];
  it.each(pairs)("keeps %s at >= 4.5:1", (_name, fg, bg) => {
    expect(contrastRatio(fg, bg)).toBeGreaterThanOrEqual(AA);
  });

  it("keeps the focus ring at >= 3:1 against the page and the terminal", () => {
    expect(contrastRatio(tokens.accentText, tokens.bg)).toBeGreaterThanOrEqual(3);
    expect(contrastRatio(tokens.accentText, tokens.surface)).toBeGreaterThanOrEqual(3);
    expect(contrastRatio(tokens.termAccent, tokens.termBg)).toBeGreaterThanOrEqual(3);
    expect(contrastRatio(tokens.termAccent, tokens.termCard)).toBeGreaterThanOrEqual(3);
  });

  it("matches the colors declared in globals.css", () => {
    const css = readFileSync(new URL("../src/app/globals.css", import.meta.url), "utf8").toLowerCase();
    const expected: Record<string, string> = {
      "--color-bg": tokens.bg,
      "--color-surface": tokens.surface,
      "--color-border": tokens.border,
      "--color-text": tokens.text,
      "--color-muted": tokens.muted,
      "--color-accent": tokens.accent,
      "--color-on-accent": tokens.onAccent,
      "--color-accent-text": tokens.accentText,
      "--color-amber-text": tokens.amberText,
      "--color-amber-bg": tokens.amberBg,
      "--color-amber-border": tokens.amberBorder,
      "--color-term-bg": tokens.termBg,
      "--color-term-card": tokens.termCard,
      "--color-term-border": tokens.termBorder,
      "--color-term-text": tokens.termText,
      "--color-term-muted": tokens.termMuted,
      "--color-term-accent": tokens.termAccent,
      "--color-term-amber": tokens.termAmber,
    };
    for (const [name, hex] of Object.entries(expected)) {
      expect(css, name).toContain(`${name}: ${hex.toLowerCase()};`);
    }
  });
});
