/**
 * Dark page with a yellow accent (the hero machine's colour). The `term*` tokens are the terminal
 * screen's own palette; `machine*` and `key*` belong to the hero machine and its keycaps.
 */
export const tokens = {
  bg: "#0B0B0C",
  surface: "#151517",
  border: "#2A2A2E",
  text: "#F2EFE8",
  muted: "#A8A49B",
  /** Fill for primary buttons; text on it is `onAccent`. */
  accent: "#F5C542",
  onAccent: "#0B0B0C",
  /** Links, yellow labels and the focus ring. */
  accentText: "#F5C542",
  amberText: "#FFB454",
  amberBg: "#2A1F0D",
  amberBorder: "#6B4E16",
  /** Terminal screen. */
  termBg: "#100F0C",
  termText: "#EDE6D6",
  termMuted: "#9A9384",
  termAccent: "#F5C542",
  termAmber: "#FF9F43",
  /** Receipt card inside the terminal. */
  termCard: "#0A0907",
  /** Screen frame, title-bar rule and receipt border. */
  termBorder: "#2A261C",
  /** Hero machine case. */
  machineBody: "#F5C542",
  machineShade: "#D9A21F",
  machineInk: "#3A2A05",
  /** Keycaps: cream, black and red, each with its own ink. */
  keyCream: "#FFF6E0",
  keyInk: "#17140C",
  keyCharcoal: "#1B1B1D",
  keyCharcoalText: "#F2EFE8",
  keyRed: "#C8372D",
  keyRedText: "#FFFFFF",
} as const;

function channel(v: number): number {
  const s = v / 255;
  return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
}

function luminance(hex: string): number {
  const n = parseInt(hex.replace("#", ""), 16);
  const r = (n >> 16) & 255;
  const g = (n >> 8) & 255;
  const b = n & 255;
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
}

export function contrastRatio(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}
