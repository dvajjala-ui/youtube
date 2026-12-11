import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { THEME } from "../theme";
import { Cursor, ZoomCamera } from "./ZoomCamera";

const FULL_QUERY = 'service:"checkout-api" AND cache:"MISS"';

const SPIKE_BARS = [
  { idx: 4, ts: "02:44:00", val: "1,385/s" },
  { idx: 16, ts: "02:45:00", val: "1,411/s" },
  { idx: 28, ts: "02:46:00", val: "1,398/s" },
  { idx: 40, ts: "02:47:00", val: "1,420/s" },
];

export const GrafanaExplore: React.FC = () => {
  const frame = useCurrentFrame();

  // Type query across frames 15..95
  const typedLen = Math.floor(
    interpolate(frame, [15, 95], [0, FULL_QUERY.length], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })
  );
  const queryText = FULL_QUERY.slice(0, typedLen);
  const hits = typedLen < 12 ? "48,910" : typedLen < 26 ? "19,402" : "142";
  const showFiltered = typedLen >= 26;
  const underlineProgress = interpolate(frame, [135, 165], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // Interactive chart hover scrub across spikes (frames 175..345)
  const scrubActive = frame >= 175 && frame <= 380;
  const scrubX = interpolate(frame, [175, 240, 310], [340, 580, 820], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const activeSpike = frame < 220 ? SPIKE_BARS[1] : frame < 285 ? SPIKE_BARS[2] : SPIKE_BARS[3];

  const rows = showFiltered
    ? [
        { ts: "02:47:00.014", msg: 'cache:"MISS" key="prices:all"', meta: "db_queries=1420/s", hot: true },
        { ts: "02:46:00.011", msg: 'cache:"MISS" key="prices:all"', meta: "db_queries=1398/s", hot: true },
        { ts: "02:45:00.009", msg: 'cache:"MISS" key="prices:all"', meta: "db_queries=1411/s", hot: true },
        { ts: "02:44:00.018", msg: 'cache:"MISS" key="prices:all"', meta: "db_queries=1385/s", hot: true },
      ]
    : [
        { ts: "02:47:08.401", msg: 'level:"info" msg:"PLEASE SUBSCRIBE"', meta: "duration_ms=4", hot: false },
        { ts: "02:47:05.220", msg: 'route:"/cart" status=200', meta: "duration_ms=21", hot: false },
        { ts: "02:47:00.014", msg: 'cache:"MISS" key="prices:all"', meta: "db_queries=1420/s", hot: true },
        { ts: "02:46:55.102", msg: 'route:"/catalog" status=200', meta: "duration_ms=19", hot: false },
      ];

  return (
    <ZoomCamera
      keyframes={[
        { frame: 0, scale: 1, x: 0, y: 0 },
        { frame: 115, scale: 1, x: 0, y: 0 },
        { frame: 155, scale: 1.05, x: 0, y: -14 },
        { frame: 660, scale: 1.05, x: 0, y: -14 },
      ]}
    >
      <div
        style={{
          width: "100%",
          height: "100%",
          padding: 20,
          display: "flex",
          flexDirection: "column",
          gap: 14,
          backgroundColor: "#0c0c0e",
          fontFamily: THEME.fontSans,
          position: "relative",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, fontSize: 16, fontWeight: 600 }}>
            <span style={{ color: "#f97316" }}>☀</span>
            <span style={{ color: THEME.muted }}>Home ›</span>
            <span>Explore</span>
          </div>
          <div style={{ display: "flex", gap: 8 }}>
            <span style={{ padding: "5px 12px", borderRadius: 6, backgroundColor: "#18181b", border: `1px solid ${THEME.border}`, fontSize: 13 }}>
              02:43 → 02:48
            </span>
            <span style={{ padding: "5px 12px", borderRadius: 6, backgroundColor: "#1d4ed8", fontSize: 13, fontWeight: 600 }}>
              Run query
            </span>
          </div>
        </div>

        {/* Datasource + Query bar */}
        <div
          style={{
            backgroundColor: "#111114",
            border: `1.5px solid ${THEME.border}`,
            borderRadius: 10,
            padding: 12,
            display: "flex",
            flexDirection: "column",
            gap: 10,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13, color: THEME.cyan, fontWeight: 600 }}>
            <span>●</span> Elasticsearch · prod-logs
          </div>
          <div
            style={{
              backgroundColor: "#070709",
              border: `1px solid ${THEME.borderLight}`,
              borderRadius: 8,
              padding: "10px 14px",
              fontFamily: THEME.fontMono,
              fontSize: 18,
              color: THEME.text,
              minHeight: 44,
              display: "flex",
              alignItems: "center",
            }}
          >
            <span>{queryText}</span>
            <span style={{ display: "inline-block", width: 2, height: 22, backgroundColor: THEME.cyan, marginLeft: 3, opacity: frame % 18 < 10 ? 1 : 0 }} />
          </div>
        </div>

        {/* Interactive Chart with Mouse Hover Scrub Tooltip */}
        <div
          style={{
            height: 104,
            backgroundColor: "#111114",
            border: `1px solid ${THEME.border}`,
            borderRadius: 10,
            padding: "8px 14px",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            position: "relative",
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, color: THEME.muted }}>
            <span>DB queries / sec (spike every :00s)</span>
            <span style={{ color: THEME.red, fontFamily: THEME.fontMono, fontWeight: 700 }}>peak: 1,420 req/s</span>
          </div>
          <svg width="1060" height="62" viewBox="0 0 1060 62">
            {Array.from({ length: 48 }).map((_, i) => {
              const isSpike = i % 12 === 4;
              const h = isSpike ? 52 : 7 + ((i * 7) % 5);
              return (
                <rect
                  key={i}
                  x={i * 22 + 4}
                  y={58 - h}
                  width="13"
                  height={h}
                  rx="2"
                  fill={isSpike ? THEME.red : "#27272a"}
                />
              );
            })}
            {scrubActive && (
              <line x1={scrubX - 35} y1="0" x2={scrubX - 35} y2="62" stroke="#f4f4f5" strokeWidth="1.5" strokeDasharray="3 3" />
            )}
          </svg>

          {/* Floating live hover tooltip (matches Friday Night DB Recovery chart scrub) */}
          {scrubActive && (
            <div
              style={{
                position: "absolute",
                left: Math.min(820, Math.max(80, scrubX - 70)),
                top: 24,
                padding: "6px 12px",
                borderRadius: 8,
                backgroundColor: "#18181b",
                border: `1px solid ${THEME.red}`,
                fontFamily: THEME.fontMono,
                fontSize: 13,
                boxShadow: "0 8px 24px rgba(0,0,0,0.7)",
                zIndex: 10,
              }}
            >
              <div style={{ color: THEME.muted, fontSize: 11 }}>{activeSpike.ts}</div>
              <div style={{ color: THEME.red, fontWeight: 800 }}>{activeSpike.val}</div>
            </div>
          )}
        </div>

        {/* Hits Panel */}
        <div
          style={{
            flex: 1,
            backgroundColor: "#111114",
            border: `1px solid ${THEME.border}`,
            borderRadius: 10,
            padding: 14,
            display: "flex",
            flexDirection: "column",
            gap: 10,
          }}
        >
          <div style={{ fontSize: 18, fontWeight: 700 }}>
            {hits} <span style={{ fontSize: 13, color: THEME.muted, fontWeight: 400 }}>hits</span>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 8, fontFamily: THEME.fontMono, fontSize: 15 }}>
            {rows.map((r, idx) => (
              <div
                key={idx}
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  padding: "7px 10px",
                  borderRadius: 6,
                  backgroundColor: r.hot && showFiltered ? "rgba(239, 68, 68, 0.08)" : "#0d0d10",
                  border: `1px solid ${r.hot && showFiltered ? "rgba(239,68,68,0.35)" : "transparent"}`,
                }}
              >
                <div>
                  <span style={{ color: THEME.muted }}>▸ {r.ts} </span>
                  <span style={{ color: "#e4e4e7" }}>{r.msg}</span>
                </div>
                <div style={{ position: "relative", color: r.hot ? THEME.amber : THEME.muted, fontWeight: r.hot ? 700 : 400 }}>
                  {r.meta}
                  {idx === 0 && showFiltered && (
                    <div
                      style={{
                        position: "absolute",
                        left: 0,
                        bottom: -3,
                        height: 2.5,
                        width: `${underlineProgress * 100}%`,
                        backgroundColor: THEME.green,
                      }}
                    />
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        <Cursor
          keyframes={[
            { frame: 0, x: 460, y: 120 },
            { frame: 18, x: 480, y: 118 },
            { frame: 105, x: 960, y: 46 },
            { frame: 175, x: 340, y: 245 },
            { frame: 240, x: 580, y: 245 },
            { frame: 310, x: 820, y: 245 },
          ]}
          clickFrames={[14, 108]}
        />
      </div>
    </ZoomCamera>
  );
};
