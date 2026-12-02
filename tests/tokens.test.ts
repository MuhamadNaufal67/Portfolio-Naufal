import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { contrastRatio, tokens } from "../src/lib/tokens";

const AA = 4.5;

describe("tokens", () => {
  it("uses the approved dark palette with a yellow accent", () => {
    expect(tokens).toEqual({
      bg: "#0B0B0C",
      surface: "#151517",
      border: "#2A2A2E",
      text: "#F2EFE8",
      muted: "#A8A49B",
      accent: "#F5C542",
      onAccent: "#0B0B0C",
      accentText: "#F5C542",
      amberText: "#FFB454",
      amberBg: "#2A1F0D",
      amberBorder: "#6B4E16",
      termBg: "#100F0C",
      termText: "#EDE6D6",
      termMuted: "#9A9384",
      termAccent: "#F5C542",
      termAmber: "#FF9F43",
      termCard: "#0A0907",
      termBorder: "#2A261C",
      machineBody: "#F5C542",
      machineShade: "#D9A21F",
      machineInk: "#3A2A05",
      keyCream: "#FFF6E0",
      keyInk: "#17140C",
      keyCharcoal: "#1B1B1D",
      keyCharcoalText: "#F2EFE8",
      keyRed: "#C8372D",
      keyRedText: "#FFFFFF",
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
    ["machineInk on machineBody (engraved labels)", tokens.machineInk, tokens.machineBody],
    ["keyInk on keyCream (cream keycaps)", tokens.keyInk, tokens.keyCream],
    ["keyRedText on keyRed (red keycaps)", tokens.keyRedText, tokens.keyRed],
    ["accent on keyCharcoal (yellow letter on a black key)", tokens.accent, tokens.keyCharcoal],
    ["termAccent on keyCharcoal (busy Decrypt key)", tokens.termAccent, tokens.keyCharcoal],
    ["amberText on surface", tokens.amberText, tokens.surface],
    ["keyCharcoalText on keyCharcoal (dark keycaps)", tokens.keyCharcoalText, tokens.keyCharcoal],
    ["onAccent on accent (yellow buttons)", tokens.onAccent, tokens.accent],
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
      "--color-term-text": tokens.termText,
      "--color-term-muted": tokens.termMuted,
      "--color-term-accent": tokens.termAccent,
      "--color-term-amber": tokens.termAmber,
      "--color-term-card": tokens.termCard,
      "--color-term-border": tokens.termBorder,
      "--color-machine-body": tokens.machineBody,
      "--color-machine-shade": tokens.machineShade,
      "--color-machine-ink": tokens.machineInk,
      "--color-key-cream": tokens.keyCream,
      "--color-key-ink": tokens.keyInk,
      "--color-key-charcoal": tokens.keyCharcoal,
      "--color-key-charcoal-text": tokens.keyCharcoalText,
      "--color-key-red": tokens.keyRed,
      "--color-key-red-text": tokens.keyRedText,
    };
    for (const [name, hex] of Object.entries(expected)) {
      expect(css, name).toContain(`${name}: ${hex.toLowerCase()};`);
    }
  });
});
