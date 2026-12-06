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

const title = "Muhamad Naufal Nazih — Portofolio";
const description =
  "Portofolio Muhamad Naufal Nazih, mahasiswa Sistem Informasi Telkom University Jakarta: proyek web, pengalaman, dan sertifikat.";

export const metadata: Metadata = {
  // Absolute URLs for the link preview. Local builds have no public origin, so they use localhost.
  metadataBase: new URL(siteUrl() ?? "http://localhost:3000"),
  title,
  description,
  openGraph: { type: "website", title, description, siteName: "Muhamad Naufal Nazih", locale: "id_ID" },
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
    <html lang="id" className={`${inter.variable} ${mono.variable} ${serif.variable}`}>
      <body>
        <a
          href="#work"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-20 focus:rounded focus:bg-accent focus:px-3 focus:py-2 focus:text-on-accent"
        >
          Lewati ke konten
        </a>
        {children}
      </body>
    </html>
  );
}
