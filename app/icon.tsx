import { ImageResponse } from "next/og";
import { colors } from "@/lib/colors";

export const size = { width: 64, height: 64 };
export const contentType = "image/png";

export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: colors.accent,
          color: colors.bg,
          fontSize: 40,
          fontWeight: 700,
        }}
      >
        K
      </div>
    ),
    size,
  );
}
