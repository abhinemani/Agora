import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { heldTotals } from "@/lib/totals";

export const alt = "Agora: the easiest compliant way to buy it";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const dynamic = "force-dynamic";

/** The picture a shared link shows: the headline, the mark and the count of contracts, in the hero's colors. An image can't
 * read the theme's tokens, so the three colors are written out here (brand, onbrand and onbrand-soft in tailwind.config.ts). */
export default async function Image() {
  const font = await readFile(join(process.cwd(), "assets/Merriweather-Bold.ttf"));
  const [navy, white, soft] = ["rgb(15, 61, 115)", "rgb(255, 255, 255)", "rgb(211, 227, 246)"];
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", background: navy, color: white, padding: "64px 80px", fontFamily: "Merriweather" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 22, fontSize: 46 }}>
          <svg width="68" height="68" viewBox="0 0 32 32">
            <path d="M2.5 9V2.5H9M23 2.5H29.5V9M29.5 23V29.5H23M9 29.5H2.5V23" fill="none" stroke={soft} strokeOpacity="0.5" strokeWidth="1.6" />
            <path d="M8 13V8H13M19 8H24V13M24 19V24H19M13 24H8V19" fill="none" stroke={soft} strokeWidth="2" />
            <rect x="13" y="13" width="6" height="6" fill={white} />
          </svg>
          Agora
        </div>
        <div style={{ display: "flex", fontSize: 84, lineHeight: 1.14, maxWidth: 980 }}>The easiest compliant way to buy it</div>
        <div style={{ display: "flex", fontSize: 34, color: soft }}>{`${heldTotals().contracts.toLocaleString("en-US")} current contracts for cities, counties and districts.`}</div>
      </div>
    ),
    { ...size, fonts: [{ name: "Merriweather", data: font, weight: 700 }] },
  );
}
