import { ImageResponse } from "next/og";

export const alt = "ARENA: If you can ask it, you can bet it.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OgImage() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", background: "#0B0B10", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: 72, color: "#F3F3F7" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 18, fontSize: 40, fontWeight: 700 }}>
          <div style={{ width: 56, height: 56, borderRadius: 16, background: "#8B7CFF", display: "flex" }} />
          ARENA
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <div style={{ fontSize: 84, fontWeight: 700, lineHeight: 1, letterSpacing: -3 }}>If you can ask it,</div>
          <div style={{ fontSize: 84, fontWeight: 700, lineHeight: 1, letterSpacing: -3, color: "#8B7CFF" }}>you can bet it.</div>
        </div>
        <div style={{ display: "flex", gap: 16 }}>
          <div style={{ display: "flex", background: "#3DDC97", color: "#0B0B10", borderRadius: 16, padding: "14px 26px", fontSize: 30, fontWeight: 700 }}>Yes 38¢</div>
          <div style={{ display: "flex", background: "#FF5C7A", color: "#0B0B10", borderRadius: 16, padding: "14px 26px", fontSize: 30, fontWeight: 700 }}>No 62¢</div>
          <div style={{ display: "flex", alignItems: "center", fontSize: 30, color: "#A0A0B2", marginLeft: 12 }}>SOL above $200 on Friday?</div>
        </div>
      </div>
    ),
    size
  );
}
