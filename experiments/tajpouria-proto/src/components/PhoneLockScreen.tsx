import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { THEME } from "../theme";

type PhoneLockScreenProps = {
  timeText: string;
  dateText?: string;
  variant: "triggered" | "resolved";
  bannerDelayFrame?: number;
};

export const PhoneLockScreen: React.FC<PhoneLockScreenProps> = ({
  timeText,
  dateText = "Friday, 11 December",
  variant,
  bannerDelayFrame = 15,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const bannerSpring = spring({
    frame: frame - bannerDelayFrame,
    fps,
    config: { damping: 16, stiffness: 160 },
  });

  const bannerY = interpolate(bannerSpring, [0, 1], [-24, 0]);
  const isTriggered = variant === "triggered";

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        backgroundColor: THEME.bg,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontFamily: THEME.fontSans,
      }}
    >
      {/* iPhone Bezel */}
      <div
        style={{
          width: 410,
          height: 670,
          borderRadius: 54,
          border: "4px solid #d4d4d8",
          backgroundColor: "#141416",
          padding: "18px 22px",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          position: "relative",
          boxShadow: "0 0 80px rgba(255,255,255,0.06)",
        }}
      >
        {/* Top bar + Dynamic Island */}
        <div
          style={{
            width: "100%",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            padding: "4px 10px",
            fontSize: 14,
            color: THEME.text,
            fontWeight: 600,
          }}
        >
          <span>{timeText}</span>
          <div style={{ width: 108, height: 28, borderRadius: 16, backgroundColor: "#000000" }} />
          <span style={{ fontSize: 12, letterSpacing: 1 }}>▂▄▆ 5G 🔋</span>
        </div>

        {/* Lock icon + Date + Big Clock */}
        <div style={{ marginTop: 28, color: THEME.muted, fontSize: 20 }}>🔒</div>
        <div style={{ marginTop: 8, color: "#d4d4d8", fontSize: 17 }}>{dateText}</div>
        <div
          style={{
            marginTop: 2,
            color: THEME.text,
            fontSize: 82,
            fontWeight: 300,
            letterSpacing: -2,
            lineHeight: 1.05,
          }}
        >
          {timeText}
        </div>

        {/* Notification Card */}
        <div
          style={{
            marginTop: 34,
            width: "100%",
            opacity: bannerSpring,
            transform: `translateY(${bannerY}px)`,
            backgroundColor: "rgba(30, 30, 34, 0.95)",
            border: `1.5px solid ${isTriggered ? "rgba(239, 68, 68, 0.55)" : "rgba(34, 197, 94, 0.55)"}`,
            borderRadius: 18,
            padding: "16px 18px",
            boxShadow: isTriggered
              ? "0 12px 32px rgba(239, 68, 68, 0.18)"
              : "0 12px 32px rgba(34, 197, 94, 0.14)",
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span style={{ color: THEME.green, fontWeight: 700, fontSize: 15 }}>PagerDuty</span>
            <span style={{ color: THEME.muted, fontSize: 13 }}>now</span>
          </div>

          <div style={{ marginTop: 8, color: THEME.text, fontWeight: 700, fontSize: 17 }}>
            {isTriggered ? "You have 1 triggered incident" : "#8192 CheckoutTimeout"}
          </div>
          <div
            style={{
              marginTop: 4,
              fontFamily: THEME.fontMono,
              color: "#e4e4e7",
              fontSize: 16,
            }}
          >
            {isTriggered ? "#8192 CheckoutTimeout" : "Resolved"}
          </div>

          {isTriggered ? (
            <div style={{ marginTop: 8, fontFamily: THEME.fontMono, fontSize: 13, color: THEME.muted }}>
              <span style={{ color: THEME.red, fontWeight: 700 }}>HIGH</span> · checkout-api · prod-us-east
            </div>
          ) : (
            <div style={{ marginTop: 8, fontFamily: THEME.fontMono, fontSize: 13, color: THEME.green }}>
              ● p99 latency back to 165ms
            </div>
          )}
        </div>

        {isTriggered && (
          <div
            style={{
              marginTop: 12,
              width: "100%",
              padding: "13px 0",
              borderRadius: 14,
              backgroundColor: "rgba(39, 39, 42, 0.85)",
              border: `1px solid ${THEME.borderLight}`,
              textAlign: "center",
              color: THEME.text,
              fontWeight: 700,
              fontSize: 15,
              letterSpacing: 1.5,
              opacity: bannerSpring,
            }}
          >
            ACKNOWLEDGE
          </div>
        )}
      </div>
    </div>
  );
};
