import { readFileSync } from "node:fs";
import path from "node:path";
import { ImageResponse } from "next/og";

export const size = { width: 64, height: 64 };
export const contentType = "image/png";

const portraitBase64 = readFileSync(
  path.join(process.cwd(), "public", "portrait.jpg")
).toString("base64");

export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          position: "relative",
          overflow: "hidden",
          borderRadius: "999px",
          backgroundColor: "#000000",
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={`data:image/jpeg;base64,${portraitBase64}`}
          alt=""
          width={110}
          height={84}
          style={{
            position: "absolute",
            left: -20,
            top: -14,
            width: 110,
            height: 84,
          }}
        />
      </div>
    ),
    { ...size }
  );
}
