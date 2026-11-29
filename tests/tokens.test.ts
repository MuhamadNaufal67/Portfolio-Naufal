import { describe, expect, it } from "vitest";
import { contrastRatio, tokens } from "../src/lib/tokens";

describe("tokens", () => {
  it("uses the approved palette", () => {
    expect(tokens).toEqual({
      bg: "#0A0D0B",
      surface: "#111612",
      border: "#1E2A21",
      text: "#D7E3D9",
      muted: "#8A9A8E",
      accent: "#3DDC84",
      amber: "#FFB454",
    });
  });

  it("computes the WCAG ratio", () => {
    expect(contrastRatio("#000000", "#FFFFFF")).toBeCloseTo(21, 1);
  });

  it("keeps text colors at >= 4.5:1 on bg", () => {
    expect(contrastRatio(tokens.text, tokens.bg)).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio(tokens.muted, tokens.bg)).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio(tokens.accent, tokens.bg)).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio(tokens.amber, tokens.bg)).toBeGreaterThanOrEqual(4.5);
  });
});
