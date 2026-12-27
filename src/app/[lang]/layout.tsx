import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import "../globals.css";
import { I18nProvider } from "@/components/I18n";
import { getDict, homePath, isLang, LANGS, LOCALE, type Lang } from "@/lib/i18n";
import { fontClasses } from "../fonts";
import { siteUrl } from "../site-url";

/** Every language is built ahead of time; any other first segment is a 404. */
export function generateStaticParams() {
  return LANGS.map((lang) => ({ lang }));
}
export const dynamicParams = false;

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  if (!isLang(lang)) return {};
  const { title, description } = getDict(lang).meta;
  return {
    // Absolute URLs for the link preview. Local builds have no public origin, so they use localhost.
    metadataBase: new URL(siteUrl() ?? "http://localhost:3000"),
    title,
    description,
    alternates: {
      canonical: homePath(lang),
      languages: { ...Object.fromEntries(LANGS.map((l) => [l, homePath(l)])), "x-default": homePath("id") },
    },
    openGraph: {
      type: "website",
      title,
      description,
      siteName: "Muhamad Naufal Nazih",
      locale: LOCALE[lang].og,
      alternateLocale: LANGS.filter((l) => l !== lang).map((l) => LOCALE[l].og),
      url: homePath(lang),
    },
    twitter: { card: "summary_large_image", title, description },
  };
}

/** Mobile browser chrome matches the dark page; pinch-zoom stays enabled. */
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0B0B0C",
  colorScheme: "dark",
};

export default async function RootLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ lang: string }>;
}) {
  const { lang: raw } = await params;
  if (!isLang(raw)) notFound();
  const lang: Lang = raw;
  return (
    <html lang={lang} className={fontClasses}>
      <body>
        <a
          href="#work"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-20 focus:rounded focus:bg-accent focus:px-3 focus:py-2 focus:text-on-accent"
        >
          {getDict(lang).skip}
        </a>
        <I18nProvider lang={lang}>{children}</I18nProvider>
      </body>
    </html>
  );
}
