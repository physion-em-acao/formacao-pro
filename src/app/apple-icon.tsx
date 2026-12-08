import { ImageResponse } from "next/og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

/** Favicon Apple alinhado ao bolt dourado da Formação PRO. */
export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#0A0A0C",
          borderRadius: 40,
          border: "4px solid rgba(201, 154, 32, 0.35)",
        }}
      >
        <svg
          width="104"
          height="104"
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M13.2 2.5 5.8 13.1h5.2L9.9 21.5l8.2-12.4h-5.1L13.2 2.5Z"
            fill="#C99A20"
          />
        </svg>
      </div>
    ),
    size,
  );
}
