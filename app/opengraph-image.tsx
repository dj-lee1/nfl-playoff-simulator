import { ImageResponse } from "next/og";

export const dynamic = "force-static";
export const alt = "PlayoffPath NFL playoff bracket and dynamic re-seeding simulator";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#f4f1ea",
          color: "#161513",
          padding: "64px 72px",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            fontSize: 28,
            letterSpacing: 4,
          }}
        >
          <span>ROAD TO SUPER BOWL LXI</span>
          <span>2026-27</span>
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 108, fontWeight: 700, lineHeight: 0.9 }}>PlayoffPath</div>
          <div style={{ marginTop: 24, fontSize: 36, lineHeight: 1.3, maxWidth: 980 }}>
            Free NFL playoff bracket. Divisional games re-seed live.
          </div>
        </div>
        <div
          style={{
            display: "flex",
            gap: 16,
            fontSize: 24,
          }}
        >
          <span style={{ border: "2px solid #161513", padding: "10px 16px" }}>#1 hosts lowest remaining seed</span>
          <span style={{ border: "2px solid #161513", padding: "10px 16px" }}>14-team format</span>
        </div>
      </div>
    ),
    size,
  );
}
