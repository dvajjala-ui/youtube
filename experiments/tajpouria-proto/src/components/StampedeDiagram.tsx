import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { THEME } from "../theme";

export const StampedeDiagram: React.FC = () => {
  const frame = useCurrentFrame();

  // 0..595 frames (2350..2945f; 2608..2730f is crying engineer interrupt; fix hits on "jitter" at 2775f = local 425f)
  const isExpired = frame >= 30 && frame < 425;
  const isFixed = frame >= 425;

  // Fill 20-slot DB pool during stampede, then drain cleanly ON CAMERA during "watch the connection pool drain clean"
  const filledSlots = isFixed
    ? Math.max(2, Math.round(interpolate(frame, [455, 535], [20, 3], { extrapolateRight: "clamp" })))
    : isExpired
    ? Math.min(20, Math.round(interpolate(frame, [40, 125], [3, 20], { extrapolateRight: "clamp" })))
    : 3;

  const showBanner = frame >= 95 && frame < 245;

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        backgroundColor: THEME.bg,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 32,
        fontFamily: THEME.fontSans,
        position: "relative",
      }}
    >
      {/* Top kinetic heading */}
      <div style={{ height: 48, display: "flex", alignItems: "center" }}>
        {showBanner ? (
          <div
            style={{
              fontSize: 40,
              fontWeight: 800,
              letterSpacing: 3,
              color: THEME.red,
              textTransform: "uppercase",
            }}
          >
            CACHE STAMPEDE
          </div>
        ) : isFixed ? (
          <div
            style={{
              fontSize: 30,
              fontWeight: 700,
              letterSpacing: 1.5,
              color: THEME.green,
              fontFamily: THEME.fontMono,
            }}
          >
            ttl: 300 + randomJitter(30s)
          </div>
        ) : (
          <div style={{ fontSize: 28, fontWeight: 700, letterSpacing: 2, color: THEME.text }}>
            HOW A STAMPEDE HAPPENS
          </div>
        )}
      </div>

      {/* Node-Edge Flow */}
      <div style={{ display: "flex", alignItems: "center", gap: 40, position: "relative" }}>
        {/* Node 1: checkout-api */}
        <div
          style={{
            width: 220,
            height: 110,
            borderRadius: 14,
            backgroundColor: THEME.surface,
            border: `2px solid ${THEME.borderLight}`,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: 6,
          }}
        >
          <span style={{ fontFamily: THEME.fontMono, fontSize: 18, fontWeight: 700 }}>checkout-api</span>
          <span style={{ fontSize: 13, color: THEME.muted }}>1,420 req/s</span>
        </div>

        {/* Connector + animated packets */}
        <svg width="110" height="40" viewBox="0 0 110 40">
          <line x1="0" y1="20" x2="105" y2="20" stroke={isExpired ? THEME.red : THEME.green} strokeWidth="2.5" />
          {[0, 1, 2].map((i) => {
            const px = ((frame * 6 + i * 36) % 100) + 5;
            return <circle key={i} cx={px} cy="20" r="5" fill={isExpired ? THEME.red : THEME.green} />;
          })}
        </svg>

        {/* Node 2: redis-cluster */}
        <div
          style={{
            width: 240,
            height: 110,
            borderRadius: 14,
            backgroundColor: isExpired ? "rgba(239,68,68,0.12)" : THEME.surface,
            border: `2px solid ${isExpired ? THEME.red : THEME.green}`,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: 6,
          }}
        >
          <span style={{ fontFamily: THEME.fontMono, fontSize: 18, fontWeight: 700 }}>redis-cluster</span>
          <span
            style={{
              fontFamily: THEME.fontMono,
              fontSize: 13,
              fontWeight: 700,
              color: isExpired ? THEME.red : THEME.green,
            }}
          >
            {isExpired ? "KEY EXPIRED (:00)" : isFixed ? "98% HIT RATE" : "TTL: 1s"}
          </span>
        </div>

        {/* Connector to Postgres */}
        <svg width="110" height="40" viewBox="0 0 110 40">
          <line
            x1="0"
            y1="20"
            x2="105"
            y2="20"
            stroke={isExpired ? THEME.red : "#3f3f46"}
            strokeWidth={isExpired ? 3 : 2}
            strokeDasharray={isFixed ? "6 6" : undefined}
          />
          {isExpired &&
            [0, 1, 2, 3].map((i) => {
              const px = ((frame * 8 + i * 26) % 100) + 5;
              return <circle key={i} cx={px} cy="20" r="5.5" fill={THEME.red} />;
            })}
        </svg>

        {/* Node 3: postgres-db */}
        <div
          style={{
            width: 220,
            height: 110,
            borderRadius: 14,
            backgroundColor: filledSlots === 20 ? "rgba(239,68,68,0.14)" : THEME.surface,
            border: `2px solid ${filledSlots === 20 ? THEME.red : THEME.cyan}`,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: 6,
          }}
        >
          <span style={{ fontFamily: THEME.fontMono, fontSize: 18, fontWeight: 700 }}>postgres-db</span>
          <span style={{ fontFamily: THEME.fontMono, fontSize: 13, color: filledSlots === 20 ? THEME.red : THEME.cyan }}>
            pool: {filledSlots}/20 {filledSlots === 20 ? "FULL" : "OK"}
          </span>
        </div>
      </div>

      {/* 20-Slot Connection Pool Grid (exact 3AM Observability visual) */}
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 10 }}>
        <div
          style={{
            padding: 14,
            borderRadius: 16,
            backgroundColor: "#0c1420",
            border: `2px solid ${filledSlots === 20 ? THEME.red : "#1e3a5f"}`,
            display: "grid",
            gridTemplateColumns: "repeat(5, 42px)",
            gap: 10,
          }}
        >
          {Array.from({ length: 20 }).map((_, idx) => {
            const active = idx < filledSlots;
            return (
              <div
                key={idx}
                style={{
                  width: 42,
                  height: 42,
                  borderRadius: 8,
                  backgroundColor: active
                    ? filledSlots >= 18
                      ? THEME.red
                      : THEME.cyan
                    : "#0b1220",
                  border: `1.5px solid ${active ? "rgba(255,255,255,0.25)" : "#1e293b"}`,
                }}
              />
            );
          })}
        </div>
        <span style={{ fontFamily: THEME.fontMono, fontSize: 14, color: THEME.muted }}>
          db.pool.in_use = {filledSlots} / 20
        </span>
      </div>
    </div>
  );
};
