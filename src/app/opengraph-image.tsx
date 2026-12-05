import { ImageResponse } from "next/og";
import { SITE } from "@/lib/site";

export const alt = `${SITE.name} — ${SITE.tagline}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** Imagen de previsualización para enlaces compartidos. */
export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          backgroundColor: "#123D2A",
          padding: "72px 80px",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          <svg width="56" height="56" viewBox="0 0 32 32" fill="none">
            <path
              d="M26.4 9.8A12 12 0 1 0 28 16"
              stroke="#72A985"
              strokeWidth="2.6"
              strokeLinecap="round"
            />
            <path
              d="M16 7.2c4.6 3 6 7.6 4.3 11.6-1 2.3-2.6 3.8-4.3 5-1.7-1.2-3.3-2.7-4.3-5C10 14.8 11.4 10.2 16 7.2Z"
              fill="#DCEFE2"
            />
            <path
              d="M16 10.4v10.9"
              stroke="#247A4A"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
          </svg>
          <div
            style={{
              fontSize: 34,
              letterSpacing: 8,
              color: "#FFFFFF",
              fontWeight: 600,
            }}
          >
            ECORIA
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 28 }}>
          <div
            style={{
              fontSize: 68,
              lineHeight: 1.1,
              color: "#FFFFFF",
              fontWeight: 600,
              maxWidth: 900,
            }}
          >
            Los residuos no son el final. Pueden ser el comienzo.
          </div>
          <div style={{ fontSize: 28, color: "#72A985" }}>
            De residuo a recurso · Mercado Campesino, Tarija, Bolivia
          </div>
        </div>

        <div
          style={{
            display: "flex",
            fontSize: 20,
            letterSpacing: 4,
            color: "#DCEFE2",
            opacity: 0.6,
          }}
        >
          PROYECTO PILOTO EN DESARROLLO
        </div>
      </div>
    ),
    size,
  );
}
