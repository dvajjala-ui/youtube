import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from "remotion";
import { THEME } from "./theme";
import { MacWindow } from "./components/MacWindow";
import { PhoneLockScreen } from "./components/PhoneLockScreen";
import { CutoutEngineer, MeetCallScene } from "./components/Characters";
import { StorefrontTilt } from "./components/StorefrontTilt";
import { GrafanaExplore } from "./components/GrafanaExplore";
import { AnalogyInterlude } from "./components/AnalogyInterlude";
import { StampedeDiagram } from "./components/StampedeDiagram";
import manifest from "./data/audio_manifest.json";

const SFX_EVENTS: { id: string; frame: number; file: string; volume: number }[] = [
  { id: "pager", frame: 58, file: "sfx/pager.wav", volume: 0.55 },
  { id: "whoosh_store", frame: 584, file: "sfx/whoosh.wav", volume: 0.35 },
  { id: "pop_pay", frame: 688, file: "sfx/pop.wav", volume: 0.6 },
  { id: "alarm_504", frame: 735, file: "sfx/alarm_blip.wav", volume: 0.45 },
  { id: "whoosh_call", frame: 798, file: "sfx/whoosh.wav", volume: 0.35 },
  { id: "pop_false1", frame: 1106, file: "sfx/pop.wav", volume: 0.55 },
  { id: "pop_false2", frame: 1164, file: "sfx/pop.wav", volume: 0.55 },
  { id: "pop_confess", frame: 1290, file: "sfx/pop.wav", volume: 0.6 },
  { id: "whoosh_confess", frame: 1335, file: "sfx/whoosh.wav", volume: 0.35 },
  { id: "pop_graf1", frame: 1514, file: "sfx/pop.wav", volume: 0.55 },
  // Grafana typing burst
  { id: "tk1", frame: 1520, file: "sfx/keytick.wav", volume: 0.35 },
  { id: "tk2", frame: 1528, file: "sfx/keytick.wav", volume: 0.35 },
  { id: "tk3", frame: 1536, file: "sfx/keytick.wav", volume: 0.35 },
  { id: "tk4", frame: 1544, file: "sfx/keytick.wav", volume: 0.35 },
  { id: "tk5", frame: 1552, file: "sfx/keytick.wav", volume: 0.35 },
  { id: "tk6", frame: 1560, file: "sfx/keytick.wav", volume: 0.35 },
  { id: "tk7", frame: 1568, file: "sfx/keytick.wav", volume: 0.35 },
  { id: "tk8", frame: 1576, file: "sfx/keytick.wav", volume: 0.35 },
  { id: "tk9", frame: 1584, file: "sfx/keytick.wav", volume: 0.35 },
  { id: "pop_run", frame: 1608, file: "sfx/pop.wav", volume: 0.6 },
  { id: "whoosh_analogy", frame: 1836, file: "sfx/whoosh.wav", volume: 0.35 },
  { id: "alarm_turnstile", frame: 2210, file: "sfx/alarm_blip.wav", volume: 0.45 },
  { id: "whoosh_stampede", frame: 2350, file: "sfx/whoosh.wav", volume: 0.35 },
  { id: "alarm_pool", frame: 2435, file: "sfx/alarm_blip.wav", volume: 0.48 },
  { id: "whoosh_fix", frame: 2775, file: "sfx/whoosh.wav", volume: 0.35 },
  { id: "resolved_chime", frame: 2956, file: "sfx/resolved.wav", volume: 0.6 },
];

export const TajpouriaProto: React.FC = () => {
  const frame = useCurrentFrame();

  // Meet call state (800..1500f)
  const meetSpeaking: "alex" | "dev" | "none" =
    frame >= 905 && frame < 1285 ? "alex" : frame >= 1295 && frame < 1495 ? "dev" : "none";
  const meetStage: "grid" | "false_lead" | "confession" =
    frame < 1068 ? "grid" : frame < 1288 ? "false_lead" : "confession";
  const stageStartFrame = meetStage === "grid" ? 800 : meetStage === "false_lead" ? 1068 : 1288;

  return (
    <AbsoluteFill style={{ backgroundColor: THEME.bg }}>
      {/* Beat 1A (0..52f): Sleeping cutout over moonlit blurred bedroom */}
      <Sequence from={0} durationInFrames={52}>
        <CutoutEngineer pose="sleeping" room="bedroom" />
      </Sequence>

      {/* Beat 1B (52..186f): PagerDuty 2:47 triggered lock screen */}
      <Sequence from={52} durationInFrames={134}>
        <PhoneLockScreen timeText="2:47" variant="triggered" bannerDelayFrame={6} />
      </Sequence>

      {/* Beat 1C (186..336f): Startled engineer wakes up in bedroom */}
      <Sequence from={186} durationInFrames={150}>
        <CutoutEngineer pose="startled" room="bedroom" isSpeaking={frame >= 190 && frame <= 332} />
      </Sequence>

      {/* Beat 1D (336..585f): Desk intro + fourth-wall jinx banter */}
      <Sequence from={336} durationInFrames={249}>
        <CutoutEngineer pose="thinking" room="desk" isSpeaking={frame >= 508 && frame <= 580} />
      </Sequence>

      {/* Beat 2 (585..800f): 3D Perspective Storefront Tilt + 504 Timeout */}
      <Sequence from={585} durationInFrames={215}>
        <StorefrontTilt />
      </Sequence>

      {/* Beat 3 (800..1500f): Google Meet w/ photorealistic portrait + 2D · _ · mask + False Lead + Confession */}
      <Sequence from={800} durationInFrames={700}>
        <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
          <MacWindow
            url="meet.google.com/pls-subs-cribe"
            tabs={[{ label: "Meet - Incident #8192", active: true }, { label: "Grafana" }]}
            width={1140}
            height={635}
          >
            <MeetCallScene speakingId={meetSpeaking} stage={meetStage} stageStartFrame={stageStartFrame} />
          </MacWindow>
        </AbsoluteFill>
      </Sequence>

      {/* Beat 4 (1500..1836f): Grafana Explore + query filter + interactive hover scrub */}
      <Sequence from={1500} durationInFrames={336}>
        <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
          <MacWindow
            url="grafana.acme.internal/explore"
            tabs={[{ label: "Explore - Grafana", active: true }, { label: "checkout-api" }]}
            width={1140}
            height={635}
          >
            <GrafanaExplore />
          </MacWindow>
        </AbsoluteFill>
      </Sequence>

      {/* Beat 5 (1836..2350f): Stark White-on-Black Analogy Interlude (The Turnstile Problem) */}
      <Sequence from={1836} durationInFrames={514}>
        <AnalogyInterlude />
      </Sequence>

      {/* Beat 6 (2350..2945f): Node-Edge Cache Stampede + 20-slot Pool + Live Drain */}
      <Sequence from={2350} durationInFrames={595}>
        <StampedeDiagram />
      </Sequence>

      {/* Panicked crying engineer cutout interrupt over RGB desk (2608..2730f) */}
      <Sequence from={2608} durationInFrames={122}>
        <CutoutEngineer pose="crying" room="desk" isSpeaking={frame >= 2616 && frame <= 2727} />
      </Sequence>

      {/* Beat 7 (2945..3132f): Quiet 3:04 AM Lock Screen Resolved Callback + Wireframe Channel Mark */}
      <Sequence from={2945} durationInFrames={187}>
        <AbsoluteFill>
          <PhoneLockScreen timeText="3:04" variant="resolved" bannerDelayFrame={10} />
          <svg
            width="64"
            height="64"
            viewBox="0 0 64 64"
            style={{ position: "absolute", left: 32, bottom: 28, opacity: 0.8 }}
          >
            <polygon points="32,6 56,22 48,54 16,54 8,22" fill="none" stroke={THEME.green} strokeWidth="1.5" />
            <line x1="32" y1="6" x2="16" y2="54" stroke={THEME.green} strokeWidth="1" opacity="0.65" />
            <line x1="32" y1="6" x2="48" y2="54" stroke={THEME.green} strokeWidth="1" opacity="0.65" />
            <line x1="8" y1="22" x2="56" y2="22" stroke={THEME.green} strokeWidth="1" opacity="0.65" />
          </svg>
        </AbsoluteFill>
      </Sequence>

      {/* Subtle Night/Tension Ambient Soundscape Bed (drops out cleanly before quiet ending) */}
      <Sequence from={0} durationInFrames={2940}>
        <Audio src={staticFile("sfx/ambience_bed.wav")} volume={0.28} />
      </Sequence>

      {/* Narration + Multi-Voice Cast Audio */}
      {manifest.lines.map((line) => (
        <Sequence key={line.id} from={line.startFrame} durationInFrames={line.durationFrames}>
          <Audio src={staticFile(line.file)} volume={1} />
        </Sequence>
      ))}

      {/* UI SFX Track */}
      {SFX_EVENTS.map((sfx) => (
        <Sequence key={sfx.id} from={sfx.frame} durationInFrames={30}>
          <Audio src={staticFile(sfx.file)} volume={sfx.volume} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
