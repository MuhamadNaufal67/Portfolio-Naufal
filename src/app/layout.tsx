import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { siteUrl } from "./site-url";

const inter = localFont({
  src: "./fonts/inter-latin-wght-normal.woff2",
  variable: "--font-inter",
  weight: "100 900",
  display: "swap",
});
const mono = localFont({
  src: "./fonts/jetbrains-mono-latin-wght-normal.woff2",
  variable: "--font-jbmono",
  weight: "100 800",
  display: "swap",
});
/** Display serif, italic only: used for the name in the hero heading. */
const serif = localFont({
  src: "./fonts/instrument-serif-latin-italic.woff2",
  variable: "--font-iserif",
  weight: "400",
  style: "italic",
  display: "swap",
});

const title = "Muhamad Naufal Nazih — Portfolio";
const description =
  "Portfolio of Muhamad Naufal Nazih, Information Systems student at Telkom University Jakarta: web projects, experience and certificates.";

export const metadata: Metadata = {
  // Absolute URLs for the link preview. Local builds have no public origin, so they use localhost.
  metadataBase: new URL(siteUrl() ?? "http://localhost:3000"),
  title,
  description,
  openGraph: { type: "website", title, description, siteName: "Muhamad Naufal Nazih", locale: "en_US" },
  twitter: { card: "summary_large_image", title, description },
};

/** Mobile browser chrome matches the dark page; pinch-zoom stays enabled. */
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0B0B0C",
  colorScheme: "dark",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${mono.variable} ${serif.variable}`}>
      <body>
        <a
          href="#work"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-20 focus:rounded focus:bg-accent focus:px-3 focus:py-2 focus:text-on-accent"
        >
          Skip to content
        </a>
        {children}
      </body>
    </html>
  );
}
