import localFont from "next/font/local";

export const inter = localFont({
  src: "./fonts/inter-latin-wght-normal.woff2",
  variable: "--font-inter",
  weight: "100 900",
  display: "swap",
});
export const mono = localFont({
  src: "./fonts/jetbrains-mono-latin-wght-normal.woff2",
  variable: "--font-jbmono",
  weight: "100 800",
  display: "swap",
});
/** Display serif, italic only: used for the name in the hero heading. */
export const serif = localFont({
  src: "./fonts/instrument-serif-latin-italic.woff2",
  variable: "--font-iserif",
  weight: "400",
  style: "italic",
  display: "swap",
});

export const fontClasses = `${inter.variable} ${mono.variable} ${serif.variable}`;
