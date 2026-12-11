import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { SAMPLE_RATE, toWav } from "../../../studio/tools/_episode.mjs";

const dir = join(dirname(fileURLToPath(import.meta.url)), "..", "composition", "public", "sfx");
mkdirSync(dir, { recursive: true });

function synthTone(durationSec, decay, tones, gain = 9500) {
  const len = Math.round(durationSec * SAMPLE_RATE);
  const pcm = Buffer.alloc(len * 2);
  for (let i = 0; i < len; i++) {
    const t = i / SAMPLE_RATE;
    let v = 0;
    for (const [start, freq] of tones) {
      const age = t - start;
      if (age >= 0) {
        const env = Math.min(1, age / 0.006) * Math.exp(-age * decay);
        v += env * Math.sin(2 * Math.PI * freq * age);
      }
    }
    pcm.writeInt16LE(Math.max(-32767, Math.min(32767, Math.round(v * gain))), i * 2);
  }
  return toWav(pcm);
}

writeFileSync(join(dir, "tick.wav"), synthTone(0.18, 28, [[0, 740], [0.04, 1020]], 7500));
writeFileSync(join(dir, "alert.wav"), synthTone(0.45, 11, [[0, 520], [0.12, 390]], 9000));
writeFileSync(join(dir, "ok.wav"), synthTone(0.32, 14, [[0, 587.33], [0.08, 880]], 8000));
console.log("Generated SFX in", dir);
