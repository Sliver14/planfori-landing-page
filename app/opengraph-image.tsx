import { ImageResponse } from "next/og"

export const alt = "Planfori — Every Event. Planned for You."
export const size = {
  width: 1200,
  height: 630,
}
export const contentType = "image/png"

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
          padding: "64px 72px",
          background: "#161616",
          color: "#fdf4e8",
          fontFamily: "system-ui, -apple-system, sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", fontSize: 38, fontWeight: 900, letterSpacing: 2 }}>
            <span style={{ color: "#ffffff" }}>PLAN</span>
            <span style={{ color: "#ffadd9" }}>FORI</span>
          </div>
          <div
            style={{
              padding: "10px 22px",
              borderRadius: 99,
              background: "#ffadd9",
              color: "#161616",
              fontSize: 20,
              fontWeight: 800,
            }}
          >
            14-Day Free Trial
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              gap: 18,
              fontSize: 72,
              fontWeight: 900,
              lineHeight: 1.05,
              color: "#ffffff",
              letterSpacing: -1.5,
            }}
          >
            <span>Every Event.</span>
            <span style={{ color: "#ffadd9" }}>Planned for You.</span>
          </div>
          <div
            style={{
              fontSize: 28,
              color: "#d5d2d6",
              maxWidth: 920,
              lineHeight: 1.35,
            }}
          >
            Smart budgets, tailored checklists, vetted vendors, custom wedding websites, gift registries &amp; QR digital galleries.
          </div>
        </div>

        <div
          style={{
            display: "flex",
            gap: 16,
            fontSize: 20,
            fontWeight: 700,
            color: "#fdf4e8",
          }}
        >
          <span
            style={{
              padding: "10px 20px",
              borderRadius: 99,
              border: "2px solid #ffadd9",
            }}
          >
            Auto-Allocated Budgets
          </span>
          <span
            style={{
              padding: "10px 20px",
              borderRadius: 99,
              border: "2px solid rgba(255,255,255,0.28)",
            }}
          >
            Custom Event Websites
          </span>
          <span
            style={{
              padding: "10px 20px",
              borderRadius: 99,
              border: "2px solid rgba(255,255,255,0.28)",
            }}
          >
            QR Digital Galleries
          </span>
        </div>
      </div>
    ),
    {
      ...size,
    }
  )
}
