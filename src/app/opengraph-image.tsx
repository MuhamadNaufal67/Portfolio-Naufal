import { ImageResponse } from "next/og";

// Link preview for LinkedIn, WhatsApp, email and others. Built once at build time.
// Uses only facts already on the page: name, study, role and the core stack.
export const alt = "Muhamad Naufal Nazih, Information Systems student at Telkom University Jakarta";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const STACK = ["Laravel", "Django", "Next.js", "PostgreSQL"];

export default function OpengraphImage() {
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
          background: "#F4F7F3",
          color: "#0F1A13",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", fontSize: 30, fontWeight: 700 }}>
          naufal<span style={{ color: "#0A7A3D" }}>.</span>dev
        </div>

        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", fontSize: 76, fontWeight: 700, letterSpacing: -2, lineHeight: 1.05 }}>
            Muhamad Naufal Nazih
          </div>
          <div style={{ display: "flex", marginTop: 20, fontSize: 34, color: "#4F6254" }}>
            Information Systems student · Telkom University Jakarta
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
              background: "#0E1310",
              color: "#D7E3D9",
              fontSize: 28,
            }}
          >
            <span style={{ color: "#8A9A8E" }}>$</span>
            <span style={{ color: "#3DDC84", letterSpacing: 3 }}>PORTFOLIO</span>
            <span style={{ width: 14, height: 30, background: "#3DDC84" }} />
          </div>
          <div style={{ display: "flex", gap: 12 }}>
            {STACK.map((s) => (
              <div
                key={s}
                style={{
                  display: "flex",
                  padding: "10px 20px",
                  borderRadius: 999,
                  border: "2px solid #D9E2DA",
                  background: "#FFFFFF",
                  fontSize: 24,
                  color: "#0F1A13",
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
