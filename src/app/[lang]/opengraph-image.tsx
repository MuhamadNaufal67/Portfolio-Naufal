import { ImageResponse } from "next/og";
import { getDict, isLang, DEFAULT_LANG, LANGS } from "@/lib/i18n";

// Link preview for LinkedIn, WhatsApp, email and others. Built once at build time.
// Uses only facts already on the page: name, study, role and the core stack.
export const alt = "Muhamad Naufal Nazih";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** One image per language, built at build time. */
export function generateStaticParams() {
  return LANGS.map((lang) => ({ lang }));
}

const STACK = ["Laravel", "Django", "Next.js", "PostgreSQL"];

export default async function OpengraphImage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang: raw } = await params;
  const t = getDict(isLang(raw) ? raw : DEFAULT_LANG).meta;
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px 72px",
          background: "#0B0B0C",
          color: "#F2EFE8",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", fontSize: 30, fontWeight: 700 }}>
          {t.ogLabel}
        </div>

        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", fontSize: 76, fontWeight: 700, letterSpacing: -2, lineHeight: 1.05 }}>
            Muhamad Naufal Nazih
          </div>
          <div style={{ display: "flex", marginTop: 20, fontSize: 34, color: "#A8A49B" }}>
            {t.ogLine}
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 16,
              padding: "18px 28px",
              borderRadius: 18,
              background: "#F5C542",
              color: "#0B0B0C",
              fontSize: 28,
            }}
          >
            <span style={{ color: "#6B4E16" }}>$</span>
            <span style={{ color: "#0B0B0C", letterSpacing: 3 }}>PORTFOLIO</span>
            <span style={{ width: 14, height: 30, background: "#0B0B0C" }} />
          </div>
          <div style={{ display: "flex", gap: 12 }}>
            {STACK.map((s) => (
              <div
                key={s}
                style={{
                  display: "flex",
                  padding: "10px 20px",
                  borderRadius: 999,
                  border: "2px solid #2A2A2E",
                  background: "#151517",
                  fontSize: 24,
                  color: "#F2EFE8",
                }}
              >
                {s}
              </div>
            ))}
          </div>
        </div>
      </div>
    ),
    size,
  );
}
