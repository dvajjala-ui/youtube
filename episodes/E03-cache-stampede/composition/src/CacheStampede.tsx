import React from "react";
import {
  AbsoluteFill,
  Audio,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { createClock } from "@studio/kit";
import { IncidentCharacter } from "../../../../studio/src/incident/Character";
import { incidentPalettes } from "../../../../studio/src/incident/design";
import timing from "./data/words.json";

export const stampedeClock = createClock(timing);
const P = incidentPalettes.night;
const FPS = stampedeClock.fps;
const HOLD_FRAMES = 60; // 2s hold on the final rule card
export const stampedeTotalFrames = stampedeClock.totalFrames + HOLD_FRAMES;

const SANS = "'Segoe UI', 'Inter', Arial, sans-serif";
const MONO = "'Cascadia Mono', 'Consolas', 'Courier New', monospace";

const ORDER = ["hook", "normal", "stampede", "fix", "payoff"] as const;
type SegId = (typeof ORDER)[number];

const RANGES = Object.fromEntries(
  ORDER.map((id) => [id, stampedeClock.segRange(id)]),
) as Record<SegId, { start: number; end: number }>;

const STARTS = {} as Record<SegId, number>;
const ENDS = {} as Record<SegId, number>;
ORDER.forEach((id, i) => {
  STARTS[id] = i === 0 ? 0 : Math.max(0, stampedeClock.fr(RANGES[id].start) - 5);
});
ORDER.forEach((id, i) => {
  ENDS[id] = i === ORDER.length - 1 ? stampedeTotalFrames : STARTS[ORDER[i + 1]];
});

const cue = (id: SegId, word: string) => stampedeClock.spoken(word, RANGES[id].start);
const CUE = {
  midnight: cue("hook", "midnight"),
  zeroHook: cue("hook", "zero"),
  expires: cue("hook", "expires"),
  thousandHook: cue("hook", "thousand"),
  slam: cue("hook", "slam"),
  hot: cue("normal", "hot"),
  feed: cue("normal", "feed"),
  ms: cue("normal", "milliseconds"),
  pgNormal: cue("normal", "postgres"),
  four: cue("normal", "four"),
  sixty: cue("stampede", "sixty"),
  zeroTimer: cue("stampede", "zero"),
  thousandWorkers: cue("stampede", "thousand"),
  missed: cue("stampede", "missed"),
  queried: cue("stampede", "queried"),
  database: cue("stampede", "database"),
  twoLines: cue("fix", "two"),
  jitter: cue("fix", "jitter"),
  coalesce: cue("fix", "coalesce"),
  single: cue("fix", "single"),
  oneWorker: cue("fix", "worker"),
  pgFix: cue("fix", "postgres"),
  oneQuery: cue("payoff", "one"),
  ninetyNine: cue("payoff", "ninety"),
  ruleJitter: cue("payoff", "jitter"),
  ruleCoalesce: cue("payoff", "coalesce"),
};

const CAPTIONS = stampedeClock.allCaptions([...ORDER], 5);

const clamp = (frame: number, range: [number, number], out: [number, number]) =>
  interpolate(frame, range, out, { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

const pop = (frame: number, at: number, len = 9) => clamp(frame, [at, at + len], [0, 1]);

function Backdrop({ glowColor, glowX = 50, glowY = 45, strength = 0.16 }: {
  glowColor: string;
  glowX?: number;
  glowY?: number;
  strength?: number;
}) {
  return (
    <>
      <AbsoluteFill
        style={{
          backgroundColor: P.background,
          backgroundImage:
            "linear-gradient(rgba(255,255,255,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.03) 1px, transparent 1px)",
          backgroundSize: "64px 64px",
        }}
      />
      <AbsoluteFill
        style={{
          pointerEvents: "none",
          background: `radial-gradient(ellipse at ${glowX}% ${glowY}%, ${glowColor} 0%, transparent 62%)`,
          opacity: strength,
        }}
      />
    </>
  );
}

function Chrome({ frame, scene }: { frame: number; scene: SegId }) {
  const clockLabel =
    scene === "hook"
      ? frame < CUE.zeroHook
        ? "23:59:59 UTC"
        : "00:00:00 UTC"
      : scene === "normal"
        ? "23:42:10 UTC"
        : scene === "stampede"
          ? "00:00:01 UTC"
          : scene === "fix"
            ? "PATCH · V2"
            : "00:00:00 UTC · OK";
  const isHot = (scene === "hook" && frame >= CUE.expires) || scene === "stampede";

  return (
    <>
      {/* Top progress bar */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          height: 6,
          width: `${(frame / stampedeTotalFrames) * 100}%`,
          background: isHot ? P.bad : P.good,
        }}
      />
      {/* Episode tag */}
      <div
        style={{
          position: "absolute",
          top: 38,
          left: 64,
          display: "flex",
          alignItems: "center",
          gap: 14,
          fontFamily: MONO,
          fontSize: 22,
          color: P.muted,
          letterSpacing: 1.5,
        }}
      >
        <span
          style={{
            width: 12,
            height: 12,
            borderRadius: 12,
            background: isHot ? P.bad : P.good,
            display: "inline-block",
          }}
        />
        SYSTEMS STORY · CACHE STAMPEDE
      </div>
      {/* Clock badge */}
      <div
        style={{
          position: "absolute",
          top: 32,
          right: 64,
          fontFamily: MONO,
          fontWeight: 700,
          fontSize: 24,
          letterSpacing: 1.8,
          color: isHot ? P.bad : P.ink,
          padding: "8px 18px",
          borderRadius: 10,
          border: `2px solid ${isHot ? P.bad : P.line}`,
          background: "#09111acc",
        }}
      >
        {clockLabel}
      </div>
    </>
  );
}

function CaptionBar({ frame }: { frame: number }) {
  const sec = frame / FPS;
  const active = CAPTIONS.find((c) => sec >= c.s - 0.06 && sec <= c.e + 0.18);
  if (!active) return null;
  const o = clamp(frame, [Math.round(active.s * FPS) - 2, Math.round(active.s * FPS) + 4], [0, 1]);
  return (
    <div
      style={{
        position: "absolute",
        left: 120,
        right: 120,
        bottom: 42,
        display: "flex",
        justifyContent: "center",
        pointerEvents: "none",
      }}
    >
      <div
        style={{
          fontFamily: SANS,
          fontWeight: 700,
          fontSize: 34,
          color: P.ink,
          background: "rgba(6, 12, 18, 0.86)",
          border: `2px solid ${P.line}`,
          borderRadius: 14,
          padding: "12px 28px",
          opacity: o,
          transform: `translateY(${(1 - o) * 8}px)`,
          letterSpacing: -0.3,
        }}
      >
        {active.text}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ Scene 1 */
function HookScene({ frame }: { frame: number }) {
  const expired = frame >= CUE.expires;
  const slammed = frame >= CUE.slam;
  const clockO = pop(frame, CUE.midnight, 8);
  const stormProg = clamp(frame, [CUE.thousandHook, ENDS.hook - 6], [0, 1]);
  const reqCount = slammed ? Math.round(10000 * (1 - Math.pow(1 - stormProg, 2))) : 0;
  const shake = slammed && frame < CUE.slam + 10 ? Math.sin(frame * 2.7) * 6 : 0;

  return (
    <AbsoluteFill style={{ transform: `translate(${shake}px, 0)` }}>
      <Backdrop glowColor={expired ? P.bad : P.accent} glowX={42} glowY={45} strength={expired ? 0.24 : 0.14} />
      <div style={{ position: "absolute", left: 86, top: 140, width: 1180 }}>
        {/* Big midnight clock */}
        <div style={{ opacity: clockO, transform: `translateY(${(1 - clockO) * 14}px)` }}>
          <div style={{ fontFamily: MONO, fontSize: 26, color: P.muted, letterSpacing: 2 }}>
            REDIS KEY EXPIRY EVENT
          </div>
          <div
            style={{
              fontFamily: MONO,
              fontWeight: 800,
              fontSize: 132,
              lineHeight: 1.02,
              letterSpacing: -4,
              color: frame >= CUE.zeroHook ? P.bad : P.ink,
              marginTop: 8,
            }}
          >
            {frame < CUE.zeroHook ? "23:59:59" : "00:00:00"}
          </div>
        </div>

        {/* Redis -> Postgres pipeline */}
        <div style={{ display: "flex", alignItems: "center", gap: 34, marginTop: 56 }}>
          <div
            style={{
              width: 440,
              background: P.panel,
              border: `3px solid ${expired ? P.bad : P.good}`,
              borderRadius: 20,
              padding: "28px 30px",
              opacity: pop(frame, CUE.zeroHook + 6),
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span style={{ fontFamily: MONO, fontWeight: 700, fontSize: 28, color: P.ink }}>REDIS</span>
              <span
                style={{
                  fontFamily: MONO,
                  fontWeight: 700,
                  fontSize: 22,
                  color: expired ? P.bad : P.good,
                  border: `2px solid ${expired ? P.bad : P.good}`,
                  borderRadius: 8,
                  padding: "4px 12px",
                  background: expired ? "#3b171d" : "#113324",
                }}
              >
                {expired ? "EXPIRED (0s)" : "TTL 1s"}
              </span>
            </div>
            <div style={{ fontFamily: MONO, fontSize: 24, color: P.muted, marginTop: 18 }}>
              key: <span style={{ color: P.ink }}>home:feed</span>
            </div>
            <div style={{ height: 10, background: "#08131f", borderRadius: 10, marginTop: 18, overflow: "hidden" }}>
              <div
                style={{
                  width: expired ? "0%" : "25%",
                  height: "100%",
                  background: expired ? P.bad : P.good,
                }}
              />
            </div>
          </div>

          {/* Animated burst lines */}
          <svg width="210" height="140" viewBox="0 0 210 140" aria-hidden="true">
            {[-44, -22, 0, 22, 44].map((dy, idx) => {
              const p = clamp(frame, [CUE.thousandHook + idx * 2, CUE.thousandHook + idx * 2 + 12], [0, 1]);
              const dash = 190;
              return (
                <path
                  key={dy}
                  d={`M 10 ${70 + dy * 0.45} Q 105 ${70 + dy * 1.15} 200 ${70 + dy * 0.45}`}
                  fill="none"
                  stroke={slammed ? P.bad : P.muted}
                  strokeWidth={slammed ? 5 : 3}
                  strokeDasharray={dash}
                  strokeDashoffset={dash * (1 - p)}
                  opacity={expired ? 0.95 : 0.25}
                />
              );
            })}
          </svg>

          {/* Postgres node */}
          <div
            style={{
              width: 440,
              background: P.panel,
              border: `3px solid ${slammed ? P.bad : P.line}`,
              borderRadius: 20,
              padding: "28px 30px",
              opacity: pop(frame, CUE.thousandHook - 6),
              boxShadow: slammed ? "0 0 60px rgba(255,137,127,0.28)" : undefined,
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span style={{ fontFamily: MONO, fontWeight: 700, fontSize: 28, color: P.ink }}>POSTGRES</span>
              <span
                style={{
                  fontFamily: MONO,
                  fontWeight: 700,
                  fontSize: 22,
                  color: slammed ? P.bad : P.good,
                }}
              >
                {slammed ? "OVERLOAD" : "IDLE"}
              </span>
            </div>
            <div
              style={{
                fontFamily: SANS,
                fontWeight: 900,
                fontSize: 58,
                color: slammed ? P.bad : P.ink,
                marginTop: 14,
              }}
            >
              {reqCount.toLocaleString()} <span style={{ fontSize: 26, color: P.muted }}>req/s</span>
            </div>
          </div>
        </div>
      </div>

      {/* Engineer reaction */}
      <div
        style={{
          position: "absolute",
          right: 64,
          bottom: 40,
          width: 460,
          height: 520,
          transform: `scale(${clamp(frame, [CUE.slam, CUE.slam + 14], [1, 1.07])})`,
          transformOrigin: "50% 100%",
        }}
      >
        <IncidentCharacter
          profile="arjun"
          expression={slammed ? "shock" : "thinking"}
          mouth="closed"
          blink={frame % 97 > 93}
          gesture={slammed ? "rest" : "mug"}
          style={{ width: "100%", height: "100%" }}
        />
      </div>
    </AbsoluteFill>
  );
}

/* ------------------------------------------------------------------ Scene 2 */
function NormalScene({ frame }: { frame: number }) {
  const pulse = (frame * 6) % 100;
  const cpuHighlight = pop(frame, CUE.four);

  return (
    <AbsoluteFill>
      <Backdrop glowColor={P.good} glowX={48} glowY={48} strength={0.16} />
      <div style={{ position: "absolute", left: 100, right: 100, top: 135 }}>
        <div style={{ fontFamily: MONO, fontSize: 26, color: P.good, letterSpacing: 2 }}>
          STEADY STATE · BEFORE MIDNIGHT
        </div>
        <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 68, color: P.ink, marginTop: 10, letterSpacing: -2 }}>
          One hot key shields the database
        </div>

        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginTop: 64 }}>
          {/* Clients */}
          <div
            style={{
              width: 390,
              background: P.panel,
              border: `2px solid ${P.line}`,
              borderRadius: 20,
              padding: "30px 32px",
              opacity: pop(frame, CUE.hot),
            }}
          >
            <div style={{ fontFamily: MONO, fontSize: 22, color: P.muted }}>INCOMING TRAFFIC</div>
            <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 56, color: P.ink, marginTop: 10 }}>
              10,000/s
            </div>
            <div style={{ fontFamily: MONO, fontSize: 22, color: P.good, marginTop: 10 }}>GET /api/home-feed</div>
          </div>

          {/* Fast path arrow */}
          <svg width="160" height="60" viewBox="0 0 160 60" aria-hidden="true">
            <line x1="8" y1="30" x2="146" y2="30" stroke={P.good} strokeWidth="5" strokeDasharray="14 10" strokeDashoffset={-pulse} />
            <polygon points="154,30 138,20 138,40" fill={P.good} />
          </svg>

          {/* Redis Hit */}
          <div
            style={{
              width: 470,
              background: P.panel,
              border: `3px solid ${P.good}`,
              borderRadius: 20,
              padding: "30px 34px",
              opacity: pop(frame, CUE.feed),
              boxShadow: "0 20px 60px rgba(0,0,0,0.45)",
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span style={{ fontFamily: MONO, fontWeight: 700, fontSize: 28, color: P.ink }}>REDIS CACHE</span>
              <span style={{ fontFamily: MONO, fontWeight: 700, fontSize: 22, color: P.good }}>HIT 99.9%</span>
            </div>
            <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 64, color: P.good, marginTop: 14 }}>
              {frame >= CUE.ms ? "2 ms" : "0.002 s"}
            </div>
            <div style={{ fontFamily: MONO, fontSize: 22, color: P.muted, marginTop: 10 }}>EXPIRE home:feed 60</div>
          </div>

          {/* Quiet link */}
          <svg width="140" height="60" viewBox="0 0 140 60" aria-hidden="true">
            <line x1="8" y1="30" x2="132" y2="30" stroke={P.line} strokeWidth="3" strokeDasharray="6 8" />
          </svg>

          {/* Calm Postgres */}
          <div
            style={{
              width: 390,
              background: P.panel,
              border: `2px solid ${frame >= CUE.pgNormal ? P.good : P.line}`,
              borderRadius: 20,
              padding: "30px 32px",
              opacity: pop(frame, CUE.pgNormal),
            }}
          >
            <div style={{ fontFamily: MONO, fontSize: 22, color: P.muted }}>POSTGRESQL</div>
            <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 58, color: P.good, marginTop: 10 }}>
              4% CPU
            </div>
            <div style={{ height: 12, background: "#08131f", borderRadius: 10, marginTop: 18 }}>
              <div style={{ width: `${4 + 8 * cpuHighlight}%`, height: "100%", borderRadius: 10, background: P.good }} />
            </div>
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
}

/* ------------------------------------------------------------------ Scene 3 */
function StampedeScene({ frame }: { frame: number }) {
  const spike = clamp(frame, [CUE.zeroTimer, CUE.database], [0, 1]);
  const cpu = Math.round(4 + 96 * Math.pow(spike, 1.4));
  const workers = frame < CUE.thousandWorkers ? 12 : Math.round(12 + 988 * clamp(frame, [CUE.thousandWorkers, CUE.queried], [0, 1]));

  const logs = [
    { at: CUE.zeroTimer, txt: "00:00:00.001  TTL=0  home:feed expired", col: P.accent },
    { at: CUE.thousandWorkers, txt: "00:00:00.004  worker-001..1000: CACHE MISS", col: P.bad },
    { at: CUE.missed, txt: "00:00:00.008  SELECT * FROM feed ORDER BY ts DESC", col: P.bad },
    { at: CUE.queried, txt: "00:00:00.015  pg_stat_activity: 1000 active queries", col: P.bad },
    { at: CUE.database, txt: "00:00:01.200  ERR: connection pool exhausted (100% CPU)", col: P.bad },
  ];

  // SVG chart points
  const chartProg = clamp(frame, [STARTS.stampede, CUE.database + 8], [0.15, 1]);
  const pts = [
    [0, 190],
    [160, 188],
    [280, 185],
    [350, 42],
    [500, 18],
    [680, 12],
  ]
    .map(([x, y]) => `${x},${y}`)
    .join(" ");

  return (
    <AbsoluteFill>
      <Backdrop glowColor={P.bad} glowX={35} glowY={45} strength={0.25} />
      <div style={{ position: "absolute", left: 86, right: 86, top: 120, display: "flex", gap: 46 }}>
        {/* Left: CPU chart + miss counter */}
        <div style={{ flex: 1, background: P.panel, border: `3px solid ${P.bad}`, borderRadius: 22, padding: "32px 36px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
            <span style={{ fontFamily: MONO, fontSize: 24, color: P.muted }}>POSTGRES CPU</span>
            <span style={{ fontFamily: SANS, fontWeight: 900, fontSize: 78, color: P.bad }}>{cpu}%</span>
          </div>
          <svg width="700" height="220" viewBox="0 0 700 220" style={{ marginTop: 20 }}>
            <line x1="0" y1="190" x2="700" y2="190" stroke={P.line} strokeWidth="2" />
            <line x1="0" y1="20" x2="700" y2="20" stroke={P.bad} strokeWidth="2" strokeDasharray="8 8" opacity="0.5" />
            <polyline
              points={pts}
              fill="none"
              stroke={P.bad}
              strokeWidth="7"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeDasharray="900"
              strokeDashoffset={900 * (1 - chartProg)}
            />
          </svg>
          <div style={{ display: "flex", justifyContent: "space-between", marginTop: 26, borderTop: `2px solid ${P.line}`, paddingTop: 22 }}>
            <div>
              <div style={{ fontFamily: MONO, fontSize: 20, color: P.muted }}>CONCURRENT MISSES</div>
              <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 54, color: P.ink }}>{workers.toLocaleString()}</div>
            </div>
            <div style={{ textAlign: "right" }}>
              <div style={{ fontFamily: MONO, fontSize: 20, color: P.muted }}>REDIS TTL</div>
              <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: 54, color: frame >= CUE.zeroTimer ? P.bad : P.accent }}>
                {frame >= CUE.zeroTimer ? "0s" : "1s"}
              </div>
            </div>
          </div>
        </div>

        {/* Right: Postgres live terminal */}
        <div style={{ flex: 1.05, background: "#070b10", border: `3px solid ${P.line}`, borderRadius: 22, overflow: "hidden" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "16px 22px", background: "#0e151f", borderBottom: `2px solid ${P.line}` }}>
            {[P.bad, P.accent, P.good].map((c) => (
              <div key={c} style={{ width: 14, height: 14, borderRadius: 14, background: c }} />
            ))}
            <span style={{ fontFamily: MONO, fontSize: 22, color: P.muted, marginLeft: 10 }}>postgres · primary-01</span>
          </div>
          <div style={{ padding: "26px 30px", fontFamily: MONO, fontSize: 24, lineHeight: 1.75 }}>
            {logs.map((row) => {
              const o = pop(frame, row.at, 7);
              return (
                <div key={row.txt} style={{ color: row.col, opacity: o, transform: `translateX(${(1 - o) * 14}px)`, marginBottom: 14 }}>
                  {row.txt}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
}

/* ------------------------------------------------------------------ Scene 4 */
function FixScene({ frame }: { frame: number }) {
  const { fps } = useVideoConfig();
  const c1 = spring({ frame: frame - CUE.jitter, fps, config: { damping: 18, stiffness: 140 } });
  const c2 = spring({ frame: frame - CUE.coalesce, fps, config: { damping: 18, stiffness: 140 } });
  const singleDone = frame >= CUE.pgFix;

  return (
    <AbsoluteFill>
      <Backdrop glowColor={P.good} glowX={50} glowY={50} strength={0.18} />
      <div style={{ position: "absolute", left: 86, right: 86, top: 115 }}>
        <div style={{ fontFamily: MONO, fontSize: 26, color: P.good, letterSpacing: 2, opacity: pop(frame, CUE.twoLines) }}>
          THE TWO-LINE FIX
        </div>
        <div style={{ display: "flex", gap: 44, marginTop: 28 }}>
          {/* Card 1: Jitter */}
          <div
            style={{
              flex: 1,
              background: P.panel,
              border: `3px solid ${P.accent}`,
              borderRadius: 22,
              padding: "32px 36px",
              opacity: clamp(frame, [CUE.jitter - 4, CUE.jitter + 6], [0.25, 1]),
              transform: `translateY(${(1 - c1) * 18}px)`,
            }}
          >
            <div style={{ fontFamily: MONO, fontSize: 22, color: P.accent, letterSpacing: 1.5 }}>01 · JITTER TTL</div>
            <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 42, color: P.ink, marginTop: 10 }}>
              Stagger expirations
            </div>
            <div
              style={{
                background: "#070b10",
                border: `2px solid ${P.line}`,
                borderRadius: 14,
                padding: "20px 24px",
                marginTop: 24,
                fontFamily: MONO,
                fontSize: 26,
                color: P.good,
              }}
            >
              ttl := 60*s + rand.Intn(15*s)
            </div>
            {/* Staggered dots */}
            <div style={{ marginTop: 32 }}>
              <div style={{ fontFamily: MONO, fontSize: 20, color: P.muted, marginBottom: 12 }}>EXPIRY TIMELINE (60s–75s)</div>
              <div style={{ position: "relative", height: 54, background: "#08131f", borderRadius: 12, border: `2px solid ${P.line}` }}>
                {[12, 26, 41, 57, 72, 86].map((pct, i) => (
                  <div
                    key={pct}
                    style={{
                      position: "absolute",
                      left: `${pct}%`,
                      top: 15,
                      width: 24,
                      height: 24,
                      borderRadius: 24,
                      background: P.accent,
                      opacity: pop(frame, CUE.jitter + i * 3),
                    }}
                  />
                ))}
              </div>
            </div>
          </div>

          {/* Card 2: Single-flight */}
          <div
            style={{
              flex: 1,
              background: P.panel,
              border: `3px solid ${P.good}`,
              borderRadius: 22,
              padding: "32px 36px",
              opacity: clamp(frame, [CUE.coalesce - 4, CUE.coalesce + 6], [0.25, 1]),
              transform: `translateY(${(1 - c2) * 18}px)`,
            }}
          >
            <div style={{ fontFamily: MONO, fontSize: 22, color: P.good, letterSpacing: 1.5 }}>02 · SINGLE-FLIGHT</div>
            <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 42, color: P.ink, marginTop: 10 }}>
              Coalesce concurrent misses
            </div>
            <div
              style={{
                background: "#070b10",
                border: `2px solid ${P.line}`,
                borderRadius: 14,
                padding: "20px 24px",
                marginTop: 24,
                fontFamily: MONO,
                fontSize: 26,
                color: P.good,
              }}
            >
              g.Do("home:feed", queryPostgres)
            </div>
            {/* Funnel */}
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginTop: 34 }}>
              <div style={{ fontFamily: MONO, fontSize: 24, color: P.ink, background: "#08131f", padding: "14px 20px", borderRadius: 12, border: `2px solid ${P.line}` }}>
                1,000 misses
              </div>
              <div style={{ fontFamily: MONO, fontSize: 28, color: P.good }}>───►</div>
              <div
                style={{
                  fontFamily: MONO,
                  fontWeight: 800,
                  fontSize: 28,
                  color: singleDone ? P.good : P.accent,
                  background: singleDone ? "#113324" : "#08131f",
                  padding: "14px 24px",
                  borderRadius: 12,
                  border: `3px solid ${singleDone ? P.good : P.accent}`,
                }}
              >
                {frame >= CUE.oneWorker ? "1 DB QUERY" : "coalescing…"}
              </div>
            </div>
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
}

/* ------------------------------------------------------------------ Scene 5 */
function PayoffScene({ frame }: { frame: number }) {
  return (
    <AbsoluteFill>
      <Backdrop glowColor={P.good} glowX={26} glowY={55} strength={0.2} />
      <div style={{ position: "absolute", left: 40, bottom: -10, width: 580, height: 640 }}>
        <IncidentCharacter
          profile="arjun"
          expression="smile"
          mouth="closed"
          blink={frame % 95 > 91}
          gesture="mug"
          mugLift={0.8}
          style={{ width: "100%", height: "100%" }}
        />
      </div>

      <div style={{ position: "absolute", left: 660, right: 90, top: 145 }}>
        <div style={{ fontFamily: MONO, fontSize: 24, color: P.good, letterSpacing: 2 }}>
          00:00:00 · STAMPEDE PREVENTED
        </div>

        <div style={{ display: "flex", gap: 30, marginTop: 28 }}>
          <div style={{ flex: 1, background: P.panel, border: `3px solid ${P.good}`, borderRadius: 20, padding: "28px 32px", opacity: pop(frame, CUE.oneQuery) }}>
            <div style={{ fontFamily: MONO, fontSize: 22, color: P.muted }}>POSTGRES QUERIES</div>
            <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 96, color: P.good, lineHeight: 1.05, marginTop: 8 }}>1</div>
          </div>
          <div style={{ flex: 1, background: P.panel, border: `3px solid ${P.good}`, borderRadius: 20, padding: "28px 32px", opacity: pop(frame, CUE.ninetyNine) }}>
            <div style={{ fontFamily: MONO, fontSize: 22, color: P.muted }}>CACHE HIT RATE</div>
            <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 96, color: P.good, lineHeight: 1.05, marginTop: 8 }}>99.9%</div>
          </div>
        </div>

        <div style={{ display: "flex", gap: 24, marginTop: 42 }}>
          <div
            style={{
              fontFamily: MONO,
              fontWeight: 800,
              fontSize: 34,
              color: P.accent,
              border: `3px solid ${P.accent}`,
              background: "#261d14",
              borderRadius: 16,
              padding: "18px 28px",
              opacity: pop(frame, CUE.ruleJitter),
            }}
          >
            JITTER TIMERS
          </div>
          <div
            style={{
              fontFamily: MONO,
              fontWeight: 800,
              fontSize: 34,
              color: P.good,
              border: `3px solid ${P.good}`,
              background: "#113324",
              borderRadius: 16,
              padding: "18px 28px",
              opacity: pop(frame, CUE.ruleCoalesce),
            }}
          >
            COALESCE MISSES
          </div>
        </div>

        <div style={{ fontFamily: SANS, fontSize: 28, color: P.muted, marginTop: 34, opacity: pop(frame, CUE.ruleCoalesce) }}>
          Voice &amp; word timestamps by Cartesia · Frame-synced in Remotion
        </div>
      </div>
    </AbsoluteFill>
  );
}

export const CacheStampede: React.FC = () => {
  const frame = useCurrentFrame();
  const scene = ORDER.find((id) => frame >= STARTS[id] && frame < ENDS[id]) ?? "payoff";

  return (
    <AbsoluteFill style={{ backgroundColor: P.background, fontFamily: SANS }}>
      <Audio src={staticFile("narration/master.wav")} volume={0.95} />
      <Sequence from={CUE.zeroHook} durationInFrames={12}><Audio src={staticFile("sfx/tick.wav")} volume={0.22} /></Sequence>
      <Sequence from={CUE.slam} durationInFrames={20}><Audio src={staticFile("sfx/alert.wav")} volume={0.24} /></Sequence>
      <Sequence from={CUE.zeroTimer} durationInFrames={20}><Audio src={staticFile("sfx/alert.wav")} volume={0.22} /></Sequence>
      <Sequence from={CUE.oneWorker} durationInFrames={16}><Audio src={staticFile("sfx/ok.wav")} volume={0.2} /></Sequence>
      <Sequence from={CUE.oneQuery} durationInFrames={16}><Audio src={staticFile("sfx/ok.wav")} volume={0.2} /></Sequence>

      {scene === "hook" && <HookScene frame={frame} />}
      {scene === "normal" && <NormalScene frame={frame} />}
      {scene === "stampede" && <StampedeScene frame={frame} />}
      {scene === "fix" && <FixScene frame={frame} />}
      {scene === "payoff" && <PayoffScene frame={frame} />}

      <AbsoluteFill
        style={{
          pointerEvents: "none",
          background: "radial-gradient(ellipse at 50% 45%, transparent 50%, rgba(0,0,0,0.48) 100%)",
        }}
      />
      <Chrome frame={frame} scene={scene} />
      <CaptionBar frame={frame} />
    </AbsoluteFill>
  );
};
