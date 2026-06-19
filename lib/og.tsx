import { ImageResponse } from "next/og";
import { siteName, siteUrl } from "./site";

export const OG_SIZE = { width: 1200, height: 630 };
export const OG_CONTENT_TYPE = "image/png";

// Brand palette (mirrors globals.css).
const BG = "#efeae0";
const FG = "#0f0f0f";
const MUTED = "#5c5c5c";
const ACCENT = "#c8281c";

const domain = siteUrl.replace(/^https?:\/\//, "");

// One branded card for every page's OpenGraph/Twitter preview.
export function renderOgImage(title: string, subtitle: string): ImageResponse {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "80px",
          backgroundColor: BG,
          color: FG,
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center" }}>
          <div
            style={{
              width: 28,
              height: 28,
              backgroundColor: ACCENT,
              marginRight: 16,
            }}
          />
          <div style={{ fontSize: 30, fontWeight: 600 }}>{siteName}</div>
        </div>

        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 66, fontWeight: 700, lineHeight: 1.1, letterSpacing: "-0.02em" }}>
            {title}
          </div>
          <div style={{ fontSize: 32, color: MUTED, marginTop: 24, lineHeight: 1.35 }}>
            {subtitle}
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "center", fontSize: 26, color: MUTED }}>
          <div style={{ width: 40, height: 4, backgroundColor: ACCENT, marginRight: 16 }} />
          {domain}
        </div>
      </div>
    ),
    { ...OG_SIZE }
  );
}
