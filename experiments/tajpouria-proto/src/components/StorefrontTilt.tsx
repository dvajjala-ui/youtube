import React from "react";
import { Easing, interpolate, useCurrentFrame } from "remotion";
import { THEME } from "../theme";
import { MacWindow } from "./MacWindow";
import { Cursor } from "./ZoomCamera";

export const StorefrontTilt: React.FC = () => {
  const frame = useCurrentFrame();

  // Tilt smoothly into flat front-on view and zoom toward Pay button within 215 frames
  const rotateY = interpolate(frame, [0, 55, 100], [-16, -12, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.cubic),
  });
  const scale = interpolate(frame, [0, 75, 125], [0.84, 0.92, 1.35], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.cubic),
  });
  const translateX = interpolate(frame, [0, 75, 125], [-75, -60, -165], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.cubic),
  });
  const translateY = interpolate(frame, [0, 75, 125], [0, 0, -85], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.cubic),
  });

  const clickedPay = frame >= 105;
  const timedOut = frame >= 150;
  const elapsedSec = clickedPay
    ? Math.min(8.1, interpolate(frame, [105, 155], [0.1, 8.1], { extrapolateRight: "clamp" })).toFixed(1)
    : "0.0";

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        backgroundColor: THEME.bg,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        perspective: 1200,
        position: "relative",
        overflow: "hidden",
        fontFamily: THEME.fontSans,
      }}
    >
      {/* 3D Tilted Browser */}
      <div
        style={{
          transform: `translate(${translateX}px, ${translateY}px) scale(${scale}) rotateY(${rotateY}deg)`,
          transformStyle: "preserve-3d",
        }}
      >
        <MacWindow url="acme-shop.internal/checkout" width={920} height={540}>
          <div style={{ padding: 28, display: "flex", gap: 28, height: "100%", backgroundColor: "#0a0a0c" }}>
            {/* Product Grid (with skeleton/clean aesthetic) */}
            <div style={{ flex: 1.5, display: "flex", flexDirection: "column", gap: 16 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span style={{ fontSize: 18, fontWeight: 800, letterSpacing: 1 }}>● ACME STORE</span>
                <span style={{ fontSize: 13, color: THEME.muted }}>Cart (2)</span>
              </div>
              <div style={{ display: "flex", gap: 14 }}>
                {[
                  { name: "Mechanical Keycap Set", price: "$89.00", color: "#1e293b" },
                  { name: "USB-C Desk Hub", price: "$60.00", color: "#18181b" },
                ].map((item, i) => (
                  <div
                    key={i}
                    style={{
                      flex: 1,
                      borderRadius: 12,
                      backgroundColor: "#141418",
                      border: `1px solid ${THEME.border}`,
                      padding: 14,
                    }}
                  >
                    <div style={{ height: 140, borderRadius: 8, backgroundColor: item.color, marginBottom: 12, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 34 }}>
                      {i === 0 ? "⌨" : "🔌"}
                    </div>
                    <div style={{ fontSize: 14, fontWeight: 600 }}>{item.name}</div>
                    <div style={{ fontSize: 13, color: THEME.muted, marginTop: 4 }}>{item.price}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Cart Summary & Pay Button */}
            <div
              style={{
                flex: 1,
                borderRadius: 12,
                backgroundColor: "#121216",
                border: `1px solid ${timedOut ? THEME.red : THEME.border}`,
                padding: 20,
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
              }}
            >
              <div>
                <div style={{ fontSize: 17, fontWeight: 700 }}>Cart Summary</div>
                <div style={{ marginTop: 18, display: "flex", justifyContent: "space-between", fontSize: 14, color: THEME.muted }}>
                  <span>Subtotal</span>
                  <span>$149.00</span>
                </div>
                <div style={{ marginTop: 10, display: "flex", justifyContent: "space-between", fontSize: 16, fontWeight: 700, borderTop: `1px solid ${THEME.border}`, paddingTop: 12 }}>
                  <span>Total</span>
                  <span>$149.00</span>
                </div>
              </div>

              {timedOut ? (
                <div
                  style={{
                    borderRadius: 10,
                    backgroundColor: "rgba(239, 68, 68, 0.14)",
                    border: `1.5px solid ${THEME.red}`,
                    padding: 16,
                    textAlign: "center",
                  }}
                >
                  <div style={{ color: THEME.red, fontWeight: 800, fontSize: 16 }}>✕ 504 Checkout Timeout</div>
                  <div style={{ color: "#fca5a5", fontSize: 12, marginTop: 4 }}>Upstream timed out after {elapsedSec}s</div>
                </div>
              ) : (
                <div
                  style={{
                    borderRadius: 10,
                    backgroundColor: clickedPay ? "#1e293b" : THEME.green,
                    color: clickedPay ? THEME.amber : "#041208",
                    padding: "14px 18px",
                    textAlign: "center",
                    fontWeight: 800,
                    fontSize: 16,
                    fontFamily: clickedPay ? THEME.fontMono : THEME.fontSans,
                  }}
                >
                  {clickedPay ? `⏳ Processing ${elapsedSec}s...` : "Pay $149.00"}
                </div>
              )}
            </div>
          </div>
          <Cursor keyframes={[{ frame: 65, x: 520, y: 310 }, { frame: 100, x: 740, y: 405 }]} clickFrames={[103]} />
        </MacWindow>
      </div>

      {/* Floating side telemetry cards (signature 3AM storefront tilt look) */}
      <div
        style={{
          position: "absolute",
          right: 48,
          top: 130,
          display: "flex",
          flexDirection: "column",
          gap: 14,
          opacity: interpolate(frame, [15, 35, 90, 115], [0, 1, 1, 0], { extrapolateRight: "clamp" }),
        }}
      >
        <div
          style={{
            width: 240,
            padding: 14,
            borderRadius: 12,
            backgroundColor: "#111114",
            border: `1.5px solid ${timedOut ? THEME.red : THEME.border}`,
          }}
        >
          <div style={{ fontSize: 12, color: THEME.muted }}>CHECKOUT REVENUE / MIN</div>
          <svg width="210" height="58" viewBox="0 0 210 58" style={{ marginTop: 8 }}>
            <polyline
              points="4,16 55,14 95,18 125,15 155,46 205,50"
              fill="none"
              stroke={THEME.red}
              strokeWidth="2.5"
            />
          </svg>
        </div>
        <div
          style={{
            width: 240,
            padding: 14,
            borderRadius: 12,
            backgroundColor: "#111114",
            border: `1.5px solid ${THEME.amber}`,
            fontFamily: THEME.fontMono,
            fontSize: 14,
          }}
        >
          <span style={{ color: THEME.amber }}>⟳ p99:</span>{" "}
          <span style={{ color: THEME.text, fontWeight: 700 }}>{clickedPay ? `${elapsedSec}s` : "3.2s"}</span>
        </div>
      </div>
    </div>
  );
};
