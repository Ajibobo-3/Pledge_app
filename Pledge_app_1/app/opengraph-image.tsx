import { ImageResponse } from "next/og";

export const alt = "PLEDGE: Don't sell the bag. Pledge it.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OgImage() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", background: "#0E0F0C", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: 72, color: "#F4F6EE" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 18, fontSize: 40, fontWeight: 700 }}>
          <div style={{ width: 56, height: 56, borderRadius: 16, background: "#C6F432", display: "flex" }} />
          PLEDGE
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
          <div style={{ fontSize: 92, fontWeight: 700, lineHeight: 1, letterSpacing: -3 }}>Don&apos;t sell the bag.</div>
          <div style={{ fontSize: 92, fontWeight: 700, lineHeight: 1, letterSpacing: -3, color: "#C6F432" }}>Pledge it.</div>
        </div>
        <div style={{ fontSize: 30, color: "#A3A89A" }}>Borrow HYPE or USDC against kHYPE, KNTQ, MONTRA and trending memes.</div>
      </div>
    ),
    size
  );
}
