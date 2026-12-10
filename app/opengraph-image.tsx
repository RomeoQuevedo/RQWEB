import { ImageResponse } from "next/og";
import { site } from "@/lib/site";

export const alt = `${site.name} — Official Site & Store`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// Default social share image: sunset poster with the name. Replace with a real photo by adding app/opengraph-image.jpg.
export default function OpengraphImage() {
  const stripe = (top: number, h: number) => ({
    position: "absolute" as const,
    left: 0,
    right: 0,
    top,
    height: h,
    background: "#6A2C91",
    display: "flex",
  });
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          position: "relative",
          background: "linear-gradient(180deg, #1B0B2E 0%, #6A2C91 35%, #FF2E88 70%, #FF8A3D 100%)",
          fontFamily: "sans-serif",
        }}
      >
        {/* striped sun */}
        <div
          style={{
            position: "absolute",
            right: 120,
            top: 150,
            width: 380,
            height: 380,
            borderRadius: 190,
            background: "linear-gradient(180deg, #FFE7A0, #FFC94A 45%, #FF8A3D 80%, #FF2E88)",
            display: "flex",
            overflow: "hidden",
          }}
        >
          <div style={stripe(230, 10)} />
          <div style={stripe(270, 16)} />
          <div style={stripe(315, 22)} />
        </div>
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 110, background: "#1B0B2E", display: "flex" }} />
        <div
          style={{
            position: "absolute",
            left: 80,
            top: 120,
            display: "flex",
            flexDirection: "column",
            color: "#FFC94A",
            fontSize: 150,
            fontWeight: 900,
            lineHeight: 0.9,
            textShadow: "8px 8px 0 #1B0B2E",
          }}
        >
          <span>ROMEO</span>
          <span>QUEVEDO</span>
        </div>
        <div style={{ position: "absolute", left: 84, bottom: 36, display: "flex", fontSize: 36, color: "#FFF1E0", fontWeight: 700 }}>
          De La Habana a Miami · Official site &amp; store
        </div>
      </div>
    ),
    size,
  );
}
