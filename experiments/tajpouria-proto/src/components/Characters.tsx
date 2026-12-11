import React from "react";
import { Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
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
  pose: "sleeping" | "startled" | "thinking" | "crying";
  room?: "bedroom" | "desk";
  isSpeaking?: boolean;
  caption?: string;
}> = ({ pose, room = "desk", isSpeaking = false, caption }) => {
  const frame = useCurrentFrame();
  const mouth = getMouthState(frame, isSpeaking && pose !== "sleeping");
  const pushIn = interpolate(frame, [0, 240], [1.0, 1.07], { extrapolateRight: "clamp" });
  const bgDrift = interpolate(frame, [0, 240], [1.03, 1.0], { extrapolateRight: "clamp" });
  const bobY = isSpeaking ? Math.sin(frame * 0.45) * 3 : Math.sin(frame * 0.08) * 1.5;

  const spriteFile =
    pose === "sleeping"
      ? "sprites/pose_sleeping.png"
      : pose === "startled"
      ? "sprites/pose_startled.png"
      : pose === "crying"
      ? "sprites/pose_crying.png"
      : "sprites/pose_thinking.png";

  const bgFile = room === "bedroom" ? "bg/bg_bedroom.png" : "bg/bg_desk.png";

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        backgroundColor: "#000000",
        position: "relative",
        overflow: "hidden",
      }}
    >
      {/* Textured Blurred Photographic/Painterly Room Background */}
      <Img
        src={staticFile(bgFile)}
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          objectFit: "cover",
          transform: `scale(${bgDrift})`,
        }}
      />

      {/* Ambient state glow (cold blue in bedroom / urgent red rim in panic) */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            pose === "crying"
              ? "radial-gradient(circle at 46% 52%, rgba(239, 68, 68, 0.24), rgba(0, 0, 0, 0.55) 72%)"
              : pose === "startled"
              ? "radial-gradient(circle at 38% 50%, rgba(56, 189, 248, 0.20), rgba(0, 0, 0, 0.50) 72%)"
              : "radial-gradient(circle at 50% 50%, rgba(0, 0, 0, 0.08), rgba(0, 0, 0, 0.58) 76%)",
        }}
      />

      {/* Transparent PNG Sprite + Aligned Lip-Sync Mouth Overlay */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          transform: `scale(${pushIn}) translateY(${bobY}px)`,
          transformOrigin: "center bottom",
        }}
      >
        <Img
          src={staticFile(spriteFile)}
          style={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            objectFit: "cover",
          }}
        />
        {pose !== "sleeping" && isSpeaking && (
          <Img
            src={staticFile(`sprites/mouth_${mouth}.png`)}
            style={{
              position: "absolute",
              inset: 0,
              width: "100%",
              height: "100%",
              objectFit: "cover",
            }}
          />
        )}
      </div>

      {/* Bedroom digital clock prop when sleeping */}
      {pose === "sleeping" && (
        <div
          style={{
            position: "absolute",
            right: 88,
            bottom: 84,
            padding: "10px 20px",
            borderRadius: 12,
            backgroundColor: "rgba(6, 10, 20, 0.92)",
            border: "1.5px solid rgba(148, 163, 184, 0.45)",
            fontFamily: THEME.fontMono,
            fontSize: 30,
            fontWeight: 700,
            color: "#e2e8f0",
            boxShadow: "0 0 28px rgba(56, 189, 248, 0.28)",
          }}
        >
          02:47
        </div>
      )}

      {caption && (
        <div
          style={{
            position: "absolute",
            bottom: 24,
            left: "50%",
            transform: "translateX(-50%)",
            padding: "8px 18px",
            borderRadius: 10,
            backgroundColor: "rgba(0,0,0,0.78)",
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

      {/* Subtle dark edge vignette */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          pointerEvents: "none",
          boxShadow: "inset 0 0 130px rgba(0, 0, 0, 0.85)",
        }}
      />
    </div>
  );
};

/* Google Meet Call: Photorealistic Portrait w/ 2D · _ · Mask + False Lead Option Board + Zoomer Diff */
export const MeetCallScene: React.FC<{
  speakingId: "alex" | "dev" | "none";
  stage: "grid" | "false_lead" | "confession";
  stageStartFrame: number;
}> = ({ speakingId, stage, stageStartFrame }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const localFrame = Math.max(0, frame - stageStartFrame);

  const mouth = (id: string) => getMouthState(frame, speakingId === id);

  const renderTile = (id: "you" | "alex" | "dev", name: string, compact = false) => {
    const active = speakingId === id;
    const guiltyRed = id === "dev" && stage === "confession";
    const m = mouth(id);

    return (
      <div
        key={id}
        style={{
          flex: 1,
          height: compact ? 235 : "100%",
          borderRadius: 14,
          backgroundColor: guiltyRed ? "#2a090c" : "#121215",
          border: `2.5px solid ${active ? (guiltyRed ? THEME.red : THEME.cyan) : THEME.border}`,
          position: "relative",
          overflow: "hidden",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        {id === "alex" ? (
          /* Photorealistic AI corporate portrait desaturated + 2D · _ · face mask (He Hacked His Own Company idiom) */
          <div
            style={{
              position: "relative",
              width: compact ? 240 : 350,
              height: compact ? 240 : 350,
            }}
          >
            <Img
              src={staticFile("sprites/portrait_alex_bw.png")}
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
                borderRadius: 8,
                filter: "contrast(1.08) brightness(0.95)",
              }}
            />
            {/* Exact aligned 2D · _ · face mask overlay matching portrait_alex landmark coords */}
            <svg
              viewBox="0 0 1024 1024"
              style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}
            >
              {/* Subtle pale skin mask over eyes & mouth so 2D dots pop cleanly */}
              <ellipse cx="432" cy="376" rx="48" ry="26" fill="#d4d4d8" opacity="0.92" />
              <ellipse cx="584" cy="376" rx="48" ry="26" fill="#d4d4d8" opacity="0.92" />
              <ellipse cx="510" cy="542" rx="68" ry="30" fill="#cfcfd4" opacity="0.94" />
              {/* Minimalist 2D cartoon dots + nose + animated mouth */}
              <circle cx="434" cy="376" r="10" fill="#09090b" />
              <circle cx="582" cy="376" r="10" fill="#09090b" />
              <path d="M 510 390 L 498 468 L 528 474" fill="none" stroke="#09090b" strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" />
              {m === "closed" && <line x1="464" y1="542" x2="556" y2="542" stroke="#09090b" strokeWidth="11" strokeLinecap="round" />}
              {m === "mid" && <ellipse cx="510" cy="542" rx="28" ry="16" fill="#09090b" />}
              {m === "open" && <ellipse cx="510" cy="544" rx="34" ry="25" fill="#09090b" />}
            </svg>
          </div>
        ) : (
          /* Illustrated PNG cutout portrait for You & Dev (with red guilt tint on Dev) */
          <div
            style={{
              position: "relative",
              width: compact ? 235 : 340,
              height: compact ? 235 : 340,
              display: "flex",
              alignItems: "flex-end",
              justifyContent: "center",
            }}
          >
            <Img
              src={staticFile(id === "you" ? "sprites/portrait_you_cutout.png" : "sprites/portrait_dev_cutout.png")}
              style={{
                width: "100%",
                height: "100%",
                objectFit: "contain",
                filter: guiltyRed ? "sepia(1) hue-rotate(-48deg) saturate(3.2) brightness(0.9)" : "none",
              }}
            />
            {active && (
              <svg
                viewBox="290 45 670 670"
                style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}
              >
                <ellipse cx="610" cy="412" rx="34" ry="15" fill={guiltyRed ? "#cc7a7a" : "#ced5de"} />
                {m === "mid" && <ellipse cx="610" cy="412" rx="18" ry="9" fill="#18181b" />}
                {m === "open" && <ellipse cx="610" cy="413" rx="22" ry="13" fill="#18181b" />}
              </svg>
            )}
          </div>
        )}

        {/* Active Speaker Waveform Indicator */}
        {active && (
          <div
            style={{
              position: "absolute",
              top: 12,
              right: 12,
              width: 34,
              height: 34,
              borderRadius: "50%",
              backgroundColor: guiltyRed ? THEME.red : THEME.cyan,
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

        <div
          style={{
            position: "absolute",
            bottom: 10,
            left: 12,
            padding: "4px 10px",
            borderRadius: 6,
            backgroundColor: "rgba(0,0,0,0.75)",
            fontSize: 13,
            fontWeight: 600,
            color: THEME.text,
            zIndex: 5,
          }}
        >
          {name}
        </div>
      </div>
    );
  };

  // False lead strike-out timing (synced to 08_alex_not_stripe: 1074..1285f)
  const strike1 = interpolate(localFrame, [40, 62], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const strike2 = interpolate(localFrame, [98, 120], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const option3Pulse = localFrame >= 138;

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
      <div style={{ flex: 1, display: "flex", gap: 16, overflow: "hidden" }}>
        {stage === "grid" ? (
          <div style={{ flex: 1, display: "flex", gap: 16 }}>
            {renderTile("you", "You (Sam)")}
            {renderTile("alex", "Alex (Staff SRE)")}
            {renderTile("dev", "Dev (Backend)")}
          </div>
        ) : stage === "false_lead" ? (
          <>
            {/* False Lead Option Board (BugX/Pouria elimination board idiom) */}
            <div
              style={{
                flex: 2.3,
                borderRadius: 14,
                backgroundColor: "#09090b",
                border: `1.5px solid ${THEME.borderLight}`,
                padding: "28px 32px",
                display: "flex",
                flexDirection: "column",
                gap: 18,
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span style={{ fontFamily: THEME.fontMono, fontSize: 16, fontWeight: 700, color: THEME.cyan }}>
                  SUSPECT CHECKLIST · POST /checkout (8,100ms)
                </span>
                <span style={{ padding: "4px 12px", borderRadius: 16, backgroundColor: "#18181b", border: `1px solid ${THEME.border}`, fontSize: 13 }}>
                  🖥 Alex (Presenting)
                </span>
              </div>

              {[
                { label: "1. Stripe API  POST /v1/charges", latency: "96 ms", status: "200 OK", strike: strike1, verdict: "NOT STRIPE" },
                { label: "2. Postgres Index Scan  SELECT * FROM prices", latency: "4 ms", status: "200 OK", strike: strike2, verdict: "NOT INDEX" },
              ].map((row, idx) => (
                <div
                  key={idx}
                  style={{
                    padding: "16px 20px",
                    borderRadius: 10,
                    backgroundColor: "#111114",
                    border: `1.5px solid ${row.strike > 0.2 ? "rgba(239,68,68,0.4)" : THEME.border}`,
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    position: "relative",
                    opacity: row.strike > 0.5 ? 0.52 : 1,
                  }}
                >
                  <span style={{ fontFamily: THEME.fontMono, fontSize: 17 }}>{row.label}</span>
                  <div style={{ display: "flex", gap: 12, alignItems: "center", fontFamily: THEME.fontMono, fontSize: 15 }}>
                    <span style={{ color: THEME.green }}>{row.latency}</span>
                    <span style={{ padding: "3px 8px", borderRadius: 6, backgroundColor: "rgba(34,197,94,0.14)", color: THEME.green }}>
                      {row.status}
                    </span>
                    {row.strike > 0.5 && <span style={{ color: THEME.red, fontWeight: 800 }}>✗ {row.verdict}</span>}
                  </div>
                  {row.strike > 0 && (
                    <div
                      style={{
                        position: "absolute",
                        left: 16,
                        top: "50%",
                        height: 2.5,
                        width: `${row.strike * 92}%`,
                        backgroundColor: THEME.red,
                      }}
                    />
                  )}
                </div>
              ))}

              <div
                style={{
                  padding: "18px 20px",
                  borderRadius: 10,
                  backgroundColor: option3Pulse ? "rgba(245, 158, 11, 0.12)" : "#111114",
                  border: `1.5px solid ${option3Pulse ? THEME.amber : THEME.border}`,
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <span style={{ fontFamily: THEME.fontMono, fontSize: 18, fontWeight: 700, color: THEME.amber }}>
                  3. Unexplained Wait Before Query
                </span>
                <span style={{ fontFamily: THEME.fontMono, fontSize: 18, fontWeight: 800, color: THEME.amber }}>
                  7,900 ms ???
                </span>
              </div>
            </div>

            <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 14 }}>
              {renderTile("alex", "Alex (Staff SRE)", true)}
              {renderTile("dev", "Dev (Backend)", true)}
            </div>
          </>
        ) : (
          <>
            {/* Confession: ZoomCamera pushes smoothly on cache-config.ts without clipping */}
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
                  { frame: 0, scale: 1, x: 0, y: 0 },
                  { frame: 45, scale: 1, x: 0, y: 0 },
                  { frame: 85, scale: 1.22, x: 42, y: 12 },
                  { frame: 400, scale: 1.22, x: 42, y: 12 },
                ]}
              >
                <div style={{ width: "100%", height: "100%", padding: "28px 34px", fontFamily: THEME.fontMono }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18 }}>
                    <span style={{ padding: "5px 12px", borderRadius: 8, backgroundColor: THEME.surfaceElevated, border: `1px solid ${THEME.border}`, fontSize: 14 }}>
                      cache-config.ts
                    </span>
                    <span style={{ padding: "5px 12px", borderRadius: 16, backgroundColor: THEME.surfaceElevated, border: `1px solid ${THEME.border}`, fontSize: 13 }}>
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
                        <span style={{ color: THEME.red, fontWeight: 700, backgroundColor: "rgba(239,68,68,0.18)", padding: "2px 8px", borderRadius: 6 }}>
                          60
                        </span>
                        ,
                      </span>
                      {localFrame >= 75 && (
                        <span
                          style={{
                            padding: "3px 10px",
                            borderRadius: 8,
                            backgroundColor: "#27272a",
                            border: `1px solid ${THEME.amber}`,
                            color: THEME.amber,
                            fontSize: 13,
                            opacity: Math.min(1, (localFrame - 75) / 10),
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

            <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 14 }}>
              {renderTile("alex", "Alex (Staff SRE)", true)}
              {renderTile("dev", "Dev (Backend)", true)}
            </div>
          </>
        )}
      </div>

      {/* Bottom Google Meet control bar */}
      <div style={{ height: 48, display: "flex", justifyContent: "space-between", alignItems: "center", padding: "0 8px" }}>
        <span style={{ color: THEME.muted, fontSize: 14 }}>02:52 AM · meet.google.com/pls-subs-cribe</span>
        <div style={{ display: "flex", gap: 10 }}>
          {["🎤", "📷", "🖥", "⋮"].map((icon, i) => (
            <div
              key={i}
              style={{
                width: 40,
                height: 40,
                borderRadius: "50%",
                backgroundColor: i === 2 && stage !== "grid" ? THEME.green : "#27272a",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 16,
              }}
            >
              {icon}
            </div>
          ))}
          <div style={{ width: 56, height: 40, borderRadius: 20, backgroundColor: THEME.red, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16, color: "#fff", fontWeight: 700 }}>
            ✕
          </div>
        </div>
        <span style={{ color: THEME.muted, fontSize: 14 }}>👥 3</span>
      </div>

      {stage === "false_lead" && (
        <Cursor keyframes={[{ frame: 0, x: 400, y: 380 }, { frame: 40, x: 510, y: 215 }, { frame: 100, x: 510, y: 295 }]} clickFrames={[38, 96]} />
      )}
    </div>
  );
};
