import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from "remotion";
import { THEME } from "./theme";
import { MacWindow } from "./components/MacWindow";
import { PhoneLockScreen } from "./components/PhoneLockScreen";
import { CutoutEngineer, MeetCallScene } from "./components/Characters";
import { GrafanaExplore } from "./components/GrafanaExplore";
import { StampedeDiagram } from "./components/StampedeDiagram";

type AudioEvent = {
  id: string;
  startFrame: number;
  durationFrames: number;
  file: string;
  volume?: number;
};

const AUDIO_EVENTS: AudioEvent[] = [
  { id: "01_alert", startFrame: 48, durationFrames: 132, file: "audio/01_alert.wav" },
  { id: "02_wojak_wake", startFrame: 192, durationFrames: 148, file: "audio/02_wojak_wake.wav" },
  { id: "03_narrator_call", startFrame: 345, durationFrames: 96, file: "audio/03_narrator_call.wav" },
  { id: "04_lead_ask", startFrame: 444, durationFrames: 80, file: "audio/04_lead_ask.wav" },
  { id: "05_dev_admit", startFrame: 528, durationFrames: 152, file: "audio/05_dev_admit.wav" },
  { id: "06_narrator_grafana", startFrame: 687, durationFrames: 126, file: "audio/06_narrator_grafana.wav" },
  { id: "07_narrator_spike", startFrame: 825, durationFrames: 190, file: "audio/07_narrator_spike.wav" },
  { id: "08_narrator_stampede", startFrame: 1038, durationFrames: 225, file: "audio/08_narrator_stampede.wav" },
  { id: "09_wojak_pool", startFrame: 1275, durationFrames: 108, file: "audio/09_wojak_pool.wav" },
  { id: "10_narrator_fix", startFrame: 1395, durationFrames: 164, file: "audio/10_narrator_fix.wav" },
  { id: "11_narrator_end", startFrame: 1635, durationFrames: 80, file: "audio/11_narrator_end.wav" },
];

const SFX_EVENTS: { id: string; frame: number; file: string; volume: number }[] = [
  { id: "pager", frame: 54, file: "sfx/pager.wav", volume: 0.55 },
  { id: "whoosh_call", frame: 342, file: "sfx/whoosh.wav", volume: 0.4 },
  { id: "pop_share", frame: 502, file: "sfx/pop.wav", volume: 0.6 },
  { id: "whoosh_zoom1", frame: 550, file: "sfx/whoosh.wav", volume: 0.35 },
  { id: "pop_graf1", frame: 699, file: "sfx/pop.wav", volume: 0.55 },
  // Typing burst in Grafana query bar
  { id: "tk1", frame: 706, file: "sfx/keytick.wav", volume: 0.35 },
  { id: "tk2", frame: 713, file: "sfx/keytick.wav", volume: 0.35 },
  { id: "tk3", frame: 721, file: "sfx/keytick.wav", volume: 0.35 },
  { id: "tk4", frame: 729, file: "sfx/keytick.wav", volume: 0.35 },
  { id: "tk5", frame: 737, file: "sfx/keytick.wav", volume: 0.35 },
  { id: "tk6", frame: 745, file: "sfx/keytick.wav", volume: 0.35 },
  { id: "tk7", frame: 753, file: "sfx/keytick.wav", volume: 0.35 },
  { id: "tk8", frame: 761, file: "sfx/keytick.wav", volume: 0.35 },
  { id: "tk9", frame: 769, file: "sfx/keytick.wav", volume: 0.35 },
  { id: "pop_run", frame: 793, file: "sfx/pop.wav", volume: 0.6 },
  { id: "whoosh_graf", frame: 810, file: "sfx/whoosh.wav", volume: 0.35 },
  { id: "alarm_stampede", frame: 1085, file: "sfx/alarm_blip.wav", volume: 0.45 },
  { id: "alarm_pool", frame: 1165, file: "sfx/alarm_blip.wav", volume: 0.45 },
  { id: "whoosh_fix", frame: 1395, file: "sfx/whoosh.wav", volume: 0.35 },
  { id: "resolved_chime", frame: 1630, file: "sfx/resolved.wav", volume: 0.6 },
];

export const TajpouriaProto: React.FC = () => {
  const frame = useCurrentFrame();

  const meetLocalFrame = frame - 342;
  const meetSpeaking: "alex" | "dev" | "none" =
    frame >= 444 && frame < 525 ? "alex" : frame >= 528 && frame < 680 ? "dev" : "none";

  return (
    <AbsoluteFill style={{ backgroundColor: THEME.bg }}>
      {/* Beat 1A (0..45f): Sleeping engineer at 02:47 */}
      <Sequence from={0} durationInFrames={45}>
        <CutoutEngineer pose="sleeping" />
      </Sequence>

      {/* Beat 1B (45..190f): iPhone Lock Screen PagerDuty alert */}
      <Sequence from={45} durationInFrames={145}>
        <PhoneLockScreen timeText="2:47" variant="triggered" bannerDelayFrame={8} />
      </Sequence>

      {/* Beat 1C (190..342f): Startled engineer wakes up */}
      <Sequence from={190} durationInFrames={152}>
        <CutoutEngineer pose="startled" isSpeaking={frame >= 192 && frame <= 338} />
      </Sequence>

      {/* Beat 2 (342..685f): Google Meet call + 2D face-mask + Zoomer screen share */}
      <Sequence from={342} durationInFrames={343}>
        <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
          <MacWindow
            url="meet.acme.internal/inc-8192"
            tabs={[{ label: "Meet - Incident #8192", active: true }, { label: "Grafana" }]}
            width={1140}
            height={635}
          >
            <MeetCallScene speakingId={meetSpeaking} showScreenShare={meetLocalFrame >= 163} />
          </MacWindow>
        </AbsoluteFill>
      </Sequence>

      {/* Beat 3 (685..1040f): Cloned Grafana Explore + live query typing + spike zoom */}
      <Sequence from={685} durationInFrames={355}>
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

      {/* Beat 4 (1040..1620f): Node-edge Cache Stampede + 20-slot Pool + Panicked Wojak reaction cut */}
      <Sequence from={1040} durationInFrames={580}>
        <StampedeDiagram />
      </Sequence>

      {/* Cutout panicked engineer interrupt (1275..1395f) */}
      <Sequence from={1275} durationInFrames={120}>
        <CutoutEngineer pose="panicked" isSpeaking={frame >= 1275 && frame <= 1383} />
      </Sequence>

      {/* Beat 5 (1620..1800f): 3:04 AM Lock Screen Resolved Callback + Wireframe Channel Mark */}
      <Sequence from={1620} durationInFrames={180}>
        <AbsoluteFill>
          <PhoneLockScreen timeText="3:04" variant="resolved" bannerDelayFrame={10} />
          {/* Wireframe geometric channel mark bottom-left */}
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

      {/* Narration + Dialogue Audio Tracks */}
      {AUDIO_EVENTS.map((ev) => (
        <Sequence key={ev.id} from={ev.startFrame} durationInFrames={ev.durationFrames}>
          <Audio src={staticFile(ev.file)} volume={ev.volume ?? 1} />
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
