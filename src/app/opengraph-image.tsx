import { ImageResponse } from "next/og";
import { PROFILE } from "@/data/portfolio";

export const alt = `${PROFILE.name} — Forward Deployed AI Engineer`;
export const size = { width: 1200, height: 630 };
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
          padding: "72px",
          backgroundColor: "#EAEEF3",
          color: "#13161F",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <span style={{ fontSize: 22, color: "#4C5362" }}>
            {PROFILE.location}
          </span>
          <span style={{ fontSize: 22, color: "#2F4AE0", fontWeight: 600 }}>
            {PROFILE.role}
          </span>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
          <div style={{ fontSize: 68, fontWeight: 800, lineHeight: 1.02, letterSpacing: "-0.03em" }}>
            {PROFILE.name}
          </div>
          <div style={{ fontSize: 28, color: "#4C5362", maxWidth: "880px", lineHeight: 1.35 }}>
            {PROFILE.manifestoLead}
          </div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            borderTop: "1px solid rgba(19,22,31,0.18)",
            paddingTop: "24px",
            fontSize: 22,
            color: "#13161F",
          }}
        >
          <span>Cure Culture · Founding Software Developer</span>
          <span>University of Missouri · M.S. CS</span>
        </div>
      </div>
    ),
    { ...size }
  );
}
