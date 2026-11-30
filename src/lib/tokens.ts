/** Light page palette; the `term*` tokens are the dark terminal panel's own palette. */
export const tokens = {
  bg: "#F4F7F3",
  surface: "#FFFFFF",
  border: "#D9E2DA",
  text: "#0F1A13",
  muted: "#4F6254",
  /** Fill for the primary button only; text on it is `onAccent`. */
  accent: "#3DDC84",
  onAccent: "#0A0D0B",
  /** Links, green labels and the focus ring. */
  accentText: "#0A7A3D",
  amberText: "#8A5200",
  amberBg: "#FFF4E0",
  amberBorder: "#E8C48A",
  /** Dark terminal panel only. */
  termBg: "#0E1310",
  termText: "#D7E3D9",
  termMuted: "#8A9A8E",
  termAccent: "#3DDC84",
  termAmber: "#FFB454",
  /** Receipt card inside the terminal. */
  termCard: "#0A0D0B",
  /** Panel frame, title-bar rule and receipt border inside the terminal. */
  termBorder: "#1E2A21",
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
