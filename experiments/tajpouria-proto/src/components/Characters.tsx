import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { THEME } from "../theme";
import { Cursor, ZoomCamera } from "./ZoomCamera";

type MouthState = "closed" | "mid" | "open";

const getMouthState = (frame: number, isSpeaking: boolean): MouthState => {
  if (!isSpeaking) return "closed";
  const step = Math.floor(frame / 4) % 4;
  if (step === 0) return "open";
  if (step === 1) return "mid";
  if (step === 2) return "open";
  return "closed";
};

export const CutoutEngineer: React.FC<{
  pose: "sleeping" | "startled" | "desk" | "panicked";
  isSpeaking?: boolean;
  caption?: string;
}> = ({ pose, isSpeaking = false, caption }) => {
  const frame = useCurrentFrame();
  const mouth = getMouthState(frame, isSpeaking);
  const pushIn = interpolate(frame, [0, 150], [1, 1.07], { extrapolateRight: "clamp" });

  // Subtle breathing / head bob when speaking
  const bobY = isSpeaking ? Math.sin(frame * 0.45) * 2.5 : Math.sin(frame * 0.08) * 1.2;
  const isSleeping = pose === "sleeping";
  const isPanicked = pose === "panicked";
  const isStartled = pose === "startled";

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        backgroundColor: isSleeping ? "#070b18" : "#000000",
        position: "relative",
        overflow: "hidden",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      {/* Ambient radial lighting + soft bedroom/monitor glow */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: isSleeping
            ? "radial-gradient(circle at 35% 45%, rgba(56, 189, 248, 0.14), rgba(0,0,0,0.92) 70%)"
            : isPanicked
            ? "radial-gradient(circle at 50% 45%, rgba(239, 68, 68, 0.18), rgba(0,0,0,0.95) 68%)"
            : "radial-gradient(circle at 48% 48%, rgba(148, 163, 184, 0.14), rgba(0,0,0,0.94) 68%)",
        }}
      />

      {/* Character + Desk or Bed scene */}
      <div
        style={{
          transform: `scale(${pushIn}) translateY(${bobY}px)`,
          width: 900,
          height: 540,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          position: "relative",
        }}
      >
        <svg width="860" height="520" viewBox="0 0 860 520">
          {isSleeping ? (
            /* Pillow + nightstand + glowing 02:47 phone */
            <g>
              <rect x="60" y="250" width="520" height="210" rx="34" fill="#1e2436" stroke="#334155" strokeWidth="3" />
              <rect x="540" y="340" width="220" height="140" rx="14" fill="#111827" stroke="#334155" strokeWidth="2.5" />
              <rect x="580" y="352" width="130" height="68" rx="10" fill="#05070e" stroke="#94a3b8" strokeWidth="2" />
              <text x="645" y="394" textAnchor="middle" fill="#e2e8f0" fontSize="26" fontFamily={THEME.fontMono} fontWeight="600">
                02:47
              </text>
            </g>
          ) : (
            /* Simple perspective desk + laptop (pure black void behind) */
            <g>
              <polygon points="80,410 720,360 820,515 20,515" fill="#2c221b" stroke="#0b0b0c" strokeWidth="3" />
              {/* Laptop */}
              <polygon points="210,275 430,245 455,370 235,405" fill="#18181b" stroke="#3f3f46" strokeWidth="3" />
              <polygon points="235,405 455,370 535,392 315,432" fill="#27272a" stroke="#3f3f46" strokeWidth="2.5" />
              {/* Screen glow onto desk */}
              <ellipse cx="385" cy="395" rx="90" ry="20" fill={isPanicked ? "rgba(239,68,68,0.22)" : "rgba(56,189,248,0.16)"} />
            </g>
          )}

          {/* Wojak-idiom 2D cutout engineer */}
          <g transform={isSleeping ? "translate(230, 125) rotate(-14)" : "translate(490, 95)"}>
            {/* Hoodie / shoulders */}
            <path
              d="M 15 225 C 25 160, 175 160, 195 235 L 205 295 L 5 295 Z"
              fill={isSleeping ? "#334155" : "#27272a"}
              stroke="#09090b"
              strokeWidth="4"
            />
            {/* Bald head contour */}
            <path
              d="M 48 145 C 38 75, 58 20, 112 20 C 166 20, 182 70, 172 135 C 166 168, 140 184, 108 184 C 74 184, 52 168, 48 145 Z"
              fill="#b8bcc4"
              stroke="#09090b"
              strokeWidth="4"
            />
            {/* Forehead stress lines */}
            <path d="M 85 48 Q 112 43 138 50" fill="none" stroke="#4b5563" strokeWidth="2.2" strokeLinecap="round" />
            <path d="M 90 58 Q 112 54 132 59" fill="none" stroke="#4b5563" strokeWidth="1.8" strokeLinecap="round" />

            {/* Eyes */}
            {isSleeping ? (
              <g stroke="#09090b" strokeWidth="3.2" fill="none" strokeLinecap="round">
                <path d="M 76 94 Q 88 100 100 94" />
                <path d="M 122 94 Q 134 100 146 94" />
              </g>
            ) : (
              <g>
                {/* Eyebags */}
                <path d="M 73 108 Q 88 115 102 108" fill="none" stroke="#64748b" strokeWidth="2.2" />
                <path d="M 120 108 Q 135 115 149 108" fill="none" stroke="#64748b" strokeWidth="2.2" />
                {/* Sclera (bloodshot if startled/panicked) */}
                <ellipse cx="88" cy="94" rx="13" ry={isStartled || isPanicked ? 10 : 8} fill="#f8fafc" stroke="#09090b" strokeWidth="3" />
                <ellipse cx="135" cy="94" rx="13" ry={isStartled || isPanicked ? 10 : 8} fill="#f8fafc" stroke="#09090b" strokeWidth="3" />
                {(isStartled || isPanicked) && (
                  <>
                    <path d="M 78 94 L 83 92 M 94 96 L 99 94" stroke="#ef4444" strokeWidth="1.8" />
                    <path d="M 125 94 L 130 92 M 141 96 L 146 94" stroke="#ef4444" strokeWidth="1.8" />
                  </>
                )}
                {/* Pupils */}
                <circle cx="88" cy="94" r={isPanicked ? 3.5 : 4.5} fill="#09090b" />
                <circle cx="135" cy="94" r={isPanicked ? 3.5 : 4.5} fill="#09090b" />
                {/* Furrowed brows */}
                <path d="M 72 78 L 101 84" stroke="#09090b" strokeWidth="3.5" strokeLinecap="round" />
                <path d="M 149 78 L 121 84" stroke="#09090b" strokeWidth="3.5" strokeLinecap="round" />
              </g>
            )}

            {/* Nose */}
            <path d="M 111 98 L 106 120 L 116 122" fill="none" stroke="#09090b" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />

            {/* Discrete 3-state mouth swap */}
            {mouth === "closed" && (
              <path
                d={isPanicked ? "M 88 152 Q 112 142 136 152" : "M 92 148 Q 112 146 132 148"}
                fill="none"
                stroke="#09090b"
                strokeWidth="3.2"
                strokeLinecap="round"
              />
            )}
            {mouth === "mid" && (
              <ellipse cx="112" cy="148" rx="14" ry="7" fill="#18181b" stroke="#09090b" strokeWidth="3" />
            )}
            {mouth === "open" && (
              <g>
                <ellipse cx="112" cy="149" rx="17" ry="12" fill="#18181b" stroke="#09090b" strokeWidth="3" />
                <rect x="99" y="140" width="26" height="5" rx="2" fill="#f8fafc" />
              </g>
            )}

            {/* Tears if panicked */}
            {isPanicked && (
              <g fill="#60a5fa" opacity="0.85">
                <path d="M 78 106 Q 74 125 79 138 Q 84 125 78 106 Z" />
                <path d="M 144 106 Q 140 125 145 138 Q 150 125 144 106 Z" />
              </g>
            )}

            {/* Hand pose swap */}
            {pose === "startled" && (
              <g transform="translate(-40, 140)">
                <rect x="0" y="0" width="44" height="68" rx="10" fill="#0f172a" stroke="#94a3b8" strokeWidth="2.5" />
                <rect x="5" y="7" width="34" height="54" rx="5" fill="#1e293b" />
                <circle cx="22" cy="34" r="6" fill="#ef4444" />
              </g>
            )}
          </g>
        </svg>

        {caption && (
          <div
            style={{
              position: "absolute",
              bottom: 18,
              padding: "8px 18px",
              borderRadius: 10,
              backgroundColor: "rgba(0,0,0,0.75)",
              border: `1px solid ${THEME.border}`,
              color: THEME.text,
              fontFamily: THEME.fontSans,
              fontSize: 20,
              fontWeight: 600,
            }}
          >
            {caption}
          </div>
        )}
      </div>

      {/* Subtle dark vignette */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          pointerEvents: "none",
          boxShadow: "inset 0 0 140px rgba(0,0,0,0.88)",
        }}
      />
    </div>
  );
};

/* Google Meet Corporate Portrait + 2D Face-Mask Call + Zoomer Screen Share */
export const MeetCallScene: React.FC<{
  speakingId: "alex" | "dev" | "none";
  showScreenShare: boolean;
}> = ({ speakingId, showScreenShare }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const participants = [
    { id: "you", name: "You", role: "On-Call", shirt: "#1e293b", hair: "#27272a", redTint: false },
    { id: "alex", name: "Alex", role: "Staff SRE", shirt: "#334155", hair: "#18181b", redTint: false },
    { id: "dev", name: "Dev", role: "Backend", shirt: "#3f3f46", hair: "#27272a", redTint: true },
  ] as const;

  const shareSpring = spring({
    frame: showScreenShare ? frame - 165 : 0,
    fps,
    config: { damping: 18, stiffness: 130 },
  });

  const isSpeaking = (id: string) => speakingId === id;
  const mouth = (id: string) => getMouthState(frame, isSpeaking(id));

  const renderAvatarTile = (p: (typeof participants)[number], compact = false) => {
    const active = isSpeaking(p.id);
    const tintRed = p.redTint && active;
    const m = mouth(p.id);

    return (
      <div
        key={p.id}
        style={{
          flex: 1,
          height: compact ? 235 : "100%",
          borderRadius: 14,
          backgroundColor: tintRed ? "#2a0d0f" : "#18181b",
          border: `2.5px solid ${
            active ? (tintRed ? THEME.red : THEME.cyan) : THEME.border
          }`,
          position: "relative",
          overflow: "hidden",
          display: "flex",
          alignItems: "flex-end",
          justifyContent: "center",
        }}
      >
        {/* Office/blurred grayscale backdrop */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: tintRed
              ? "radial-gradient(circle at 50% 40%, rgba(239,68,68,0.28), #140809 75%)"
              : "radial-gradient(circle at 50% 35%, rgba(161,161,170,0.16), #121215 75%)",
          }}
        />

        {/* Stylized corporate figure + 2D · _ · face mask (He Hacked His Own Company idiom) */}
        <svg width={compact ? 210 : 270} height={compact ? 210 : 270} viewBox="0 0 220 220" style={{ zIndex: 2 }}>
          {/* Suit / shirt */}
          <path d="M 35 220 C 42 155, 178 155, 185 220 Z" fill={p.shirt} />
          <path d="M 92 166 L 110 205 L 128 166 Z" fill="#e4e4e7" />
          {/* Head */}
          <ellipse cx="110" cy="96" rx="38" ry="46" fill={tintRed ? "#ef4444" : "#d4d4d8"} />
          {/* Hair */}
          <path d="M 72 86 C 72 44, 148 44, 148 86 C 138 64, 82 64, 72 86 Z" fill={p.hair} />
          {/* Minimal 2D face mask: dot eyes + L-nose + animated 3-state mouth */}
          <circle cx="95" cy="92" r="4" fill="#09090b" />
          <circle cx="125" cy="92" r="4" fill="#09090b" />
          <path d="M 110 92 L 107 107 L 114 108" fill="none" stroke="#09090b" strokeWidth="2.5" strokeLinecap="round" />
          {m === "closed" && <line x1="97" y1="121" x2="123" y2="121" stroke="#09090b" strokeWidth="3" strokeLinecap="round" />}
          {m === "mid" && <ellipse cx="110" cy="121" rx="9" ry="5" fill="#09090b" />}
          {m === "open" && <ellipse cx="110" cy="122" rx="11" ry="8" fill="#09090b" />}
        </svg>

        {/* Active speaker 3-bar waveform pill */}
        {active && (
          <div
            style={{
              position: "absolute",
              top: 12,
              right: 12,
              width: 34,
              height: 34,
              borderRadius: "50%",
              backgroundColor: tintRed ? THEME.red : THEME.cyan,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 3,
              zIndex: 5,
            }}
          >
            {[0, 1, 2].map((b) => {
              const h = 6 + Math.abs(Math.sin(frame * 0.45 + b * 1.4)) * 12;
              return <div key={b} style={{ width: 3, height: h, borderRadius: 2, backgroundColor: "#000" }} />;
            })}
          </div>
        )}

        {/* Name tag */}
        <div
          style={{
            position: "absolute",
            bottom: 10,
            left: 12,
            padding: "4px 10px",
            borderRadius: 6,
            backgroundColor: "rgba(0,0,0,0.7)",
            fontSize: 13,
            fontWeight: 600,
            color: THEME.text,
            zIndex: 5,
          }}
        >
          {p.name}
        </div>
      </div>
    );
  };

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        backgroundColor: "#0b0b0d",
        padding: 22,
        display: "flex",
        flexDirection: "column",
        gap: 16,
        fontFamily: THEME.fontSans,
        position: "relative",
      }}
    >
      {/* Main stage */}
      <div style={{ flex: 1, display: "flex", gap: 16, overflow: "hidden" }}>
        {showScreenShare ? (
          <>
            {/* Left: Zoomer Screen Share with ZoomCamera into ttl: 60 */}
            <div
              style={{
                flex: 2.3,
                borderRadius: 14,
                backgroundColor: "#09090b",
                border: `1.5px solid ${THEME.borderLight}`,
                overflow: "hidden",
                position: "relative",
              }}
            >
              <ZoomCamera
                keyframes={[
                  { frame: 165, scale: 1, x: 0, y: 0 },
                  { frame: 205, scale: 1, x: 0, y: 0 },
                  { frame: 245, scale: 1.45, x: 90, y: 30 },
                  { frame: 360, scale: 1.45, x: 90, y: 30 },
                ]}
              >
                <div style={{ width: "100%", height: "100%", padding: "28px 34px", fontFamily: THEME.fontMono }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18 }}>
                    <span
                      style={{
                        padding: "5px 12px",
                        borderRadius: 8,
                        backgroundColor: THEME.surfaceElevated,
                        border: `1px solid ${THEME.border}`,
                        fontSize: 14,
                        color: THEME.text,
                      }}
                    >
                      cache-config.ts
                    </span>
                    <span
                      style={{
                        padding: "5px 12px",
                        borderRadius: 16,
                        backgroundColor: THEME.surfaceElevated,
                        border: `1px solid ${THEME.border}`,
                        fontSize: 13,
                        color: THEME.text,
                      }}
                    >
                      🖥 Dev (Presenting)
                    </span>
                  </div>

                  <div style={{ fontSize: 19, lineHeight: 1.8, color: "#a1a1aa" }}>
                    <div>
                      <span style={{ color: "#71717a" }}>14  </span>
                      <span style={{ color: "#c084fc" }}>export const</span> cachePolicy = {"{"}
                    </div>
                    <div>
                      <span style={{ color: "#71717a" }}>15  </span>
                      {"  "}namespace: <span style={{ color: THEME.green }}>&quot;catalog:prices&quot;</span>,
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                      <span>
                        <span style={{ color: "#71717a" }}>16  </span>
                        {"  "}ttlSeconds:{" "}
                        <span
                          style={{
                            color: THEME.red,
                            fontWeight: 700,
                            backgroundColor: "rgba(239,68,68,0.18)",
                            padding: "2px 8px",
                            borderRadius: 6,
                          }}
                        >
                          60
                        </span>
                        ,
                      </span>
                      {frame >= 235 && (
                        <span
                          style={{
                            padding: "3px 10px",
                            borderRadius: 8,
                            backgroundColor: "#27272a",
                            border: `1px solid ${THEME.amber}`,
                            color: THEME.amber,
                            fontSize: 13,
                            opacity: Math.min(1, (frame - 235) / 10),
                          }}
                        >
                          expires every 1m at :00
                        </span>
                      )}
                    </div>
                    <div>
                      <span style={{ color: "#71717a" }}>17  </span>
                      {"  "}jitterSeconds: <span style={{ color: THEME.red }}>0</span>
                    </div>
                    <div>
                      <span style={{ color: "#71717a" }}>18  </span>
                      {"}"};
                    </div>
                  </div>
                </div>
              </ZoomCamera>
            </div>

            {/* Right column: stacked speakers */}
            <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 14, opacity: Math.max(0.2, shareSpring) }}>
              {renderAvatarTile(participants[1], true)}
              {renderAvatarTile(participants[2], true)}
            </div>
          </>
        ) : (
          <div style={{ flex: 1, display: "flex", gap: 16 }}>
            {participants.map((p) => renderAvatarTile(p, false))}
          </div>
        )}
      </div>

      {/* Bottom Google Meet control bar */}
      <div style={{ height: 48, display: "flex", justifyContent: "space-between", alignItems: "center", padding: "0 8px" }}>
        <span style={{ color: THEME.muted, fontSize: 14 }}>02:52 AM · Incident #8192</span>
        <div style={{ display: "flex", gap: 10 }}>
          {["🎤", "📷", "🖥", "⋮"].map((icon, i) => (
            <div
              key={i}
              style={{
                width: 40,
                height: 40,
                borderRadius: "50%",
                backgroundColor: i === 2 && showScreenShare ? THEME.green : "#27272a",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 16,
              }}
            >
              {icon}
            </div>
          ))}
          <div
            style={{
              width: 56,
              height: 40,
              borderRadius: 20,
              backgroundColor: THEME.red,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 16,
              color: "#fff",
              fontWeight: 700,
            }}
          >
            ✕
          </div>
        </div>
        <span style={{ color: THEME.muted, fontSize: 14 }}>👥 3</span>
      </div>

      <Cursor
        keyframes={[
          { frame: 130, x: 250, y: 420 },
          { frame: 158, x: 525, y: 472 },
          { frame: 230, x: 340, y: 245 },
        ]}
        clickFrames={[160]}
      />
    </div>
  );
};
