import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { THEME } from "../theme";

/* Stark white-on-black line-art analogy interlude (matches @tajpouria Wolf Fencing idiom) */
export const AnalogyInterlude: React.FC = () => {
  const frame = useCurrentFrame();

  // 0..514 frames (17.1s): synced to 12_narrator_analogy ("midnight" hits around frame 355)
  const isStampede = frame >= 340;
  const isStaggered = false;

  const titleScale = interpolate(frame, [0, 20, 45], [1.2, 1.2, 1], { extrapolateRight: "clamp" });

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        backgroundColor: "#000000",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        fontFamily: THEME.fontSans,
        position: "relative",
        overflow: "hidden",
      }}
    >
      {/* Top left minimalist label (exact Wolf Fencing typography) */}
      <div
        style={{
          position: "absolute",
          top: 38,
          left: 48,
          fontFamily: THEME.fontMono,
          fontSize: 28,
          fontWeight: 700,
          letterSpacing: 3,
          color: "#ffffff",
          transform: `scale(${titleScale})`,
          transformOrigin: "left top",
        }}
      >
        THE TURNSTILE PROBLEM
      </div>

      {/* Stark 1.5px white vector line-art diagram */}
      <svg width="1060" height="460" viewBox="0 0 1060 460">
        {/* Stadium Outer Line-Art Outline */}
        <polygon
          points="70,135 280,85 830,85 990,145 990,340 830,395 280,395 70,345"
          fill="none"
          stroke="#ffffff"
          strokeWidth="2"
          opacity="0.85"
        />

        {/* 20 Turnstiles Wall in Center (4x5 vertical gates) */}
        <line x1="510" y1="90" x2="510" y2="390" stroke="#3f3f46" strokeWidth="1.5" strokeDasharray="6 6" />
        <text x="510" y="70" textAnchor="middle" fill="#a1a1aa" fontSize="14" fontFamily={THEME.fontMono}>
          20 TURNSTILES (DB CONNECTIONS)
        </text>

        {Array.from({ length: 10 }).map((_, i) => {
          const gy = 112 + i * 27;
          const jammed = isStampede && frame >= 375;
          return (
            <g key={i}>
              <rect
                x="492"
                y={gy}
                width="36"
                height="16"
                rx="3"
                fill={jammed ? "rgba(239,68,68,0.28)" : "rgba(255,255,255,0.06)"}
                stroke={jammed ? THEME.red : isStaggered ? THEME.green : "#ffffff"}
                strokeWidth="1.6"
              />
            </g>
          );
        })}

        {/* Left Side: Fans Waiting */}
        <text x="260" y="130" textAnchor="middle" fill="#a1a1aa" fontSize="15" fontFamily={THEME.fontMono}>
          {isStampede ? "2,000 TICKETS EXPIRE AT :00" : isStaggered ? "STAGGERED ENTRY WINDOWS" : "STEADY ARRIVAL (10 / MIN)"}
        </text>

        {/* Animated Fan Dots */}
        {!isStampede &&
          [0, 1, 2, 3].map((i) => {
            const px = ((frame * 3.5 + i * 190) % 720) + 140;
            const py = 200 + (i % 3) * 38;
            return <circle key={i} cx={px} cy={py} r="6.5" fill={isStaggered ? THEME.green : "#ffffff"} />;
          })}

        {isStampede &&
          Array.from({ length: 28 }).map((_, i) => {
            const row = i % 7;
            const col = Math.floor(i / 7);
            const targetX = 468 - col * 24;
            const startX = 140 + col * 22;
            const x = interpolate(frame, [340, 385], [startX, targetX], { extrapolateRight: "clamp" });
            const y = 148 + row * 32;
            const pulse = frame >= 385 ? Math.sin(frame * 0.6 + i) * 2.5 : 0;
            return <circle key={i} cx={x + pulse} cy={y} r="7" fill={THEME.red} />;
          })}

        {/* Right Side: Coffee Stand / Cache Origin */}
        <rect
          x="740"
          y="185"
          width="175"
          height="100"
          rx="12"
          fill="#0b0b0d"
          stroke={isStampede ? THEME.red : "#ffffff"}
          strokeWidth="2"
        />
        <text x="827" y="228" textAnchor="middle" fill="#ffffff" fontSize="16" fontFamily={THEME.fontMono} fontWeight="700">
          ORIGIN DB
        </text>
        <text
          x="827"
          y="256"
          textAnchor="middle"
          fill={isStampede ? THEME.red : THEME.green}
          fontSize="14"
          fontFamily={THEME.fontMono}
        >
          {isStampede ? "LOCKED 20/20" : "HEALTHY"}
        </text>

        {/* Bottom warning pill when jammed */}
        {isStampede && frame >= 380 && (
          <g>
            <rect x="370" y="408" width="320" height="36" rx="8" fill="#18181b" stroke={THEME.amber} strokeWidth="1.5" />
            <text x="530" y="431" textAnchor="middle" fill={THEME.amber} fontSize="15" fontFamily={THEME.fontMono} fontWeight="700">
              SAME TIME = SYNCHRONIZED STAMPEDE
            </text>
          </g>
        )}
      </svg>
    </div>
  );
};
