import asyncio
import json
import math
import os
import struct
import subprocess
import wave
import edge_tts
import numpy as np

ROOT = r"F:\dwarkesh\you\tajpouria-proto"
FFMPEG = r"C:\Users\dwarkesh.vajjala\.gemini\antigravity\brain\948ee33c-2e1a-47b3-b969-7d3effee7667\scratch\bin\ffmpeg.exe"
AUDIO_DIR = os.path.join(ROOT, "public", "audio")
SFX_DIR = os.path.join(ROOT, "public", "sfx")
DATA_DIR = os.path.join(ROOT, "src", "data")
os.makedirs(AUDIO_DIR, exist_ok=True)
os.makedirs(SFX_DIR, exist_ok=True)
os.makedirs(DATA_DIR, exist_ok=True)

LINES = [
    {"id": "01_alert", "speaker": "pager", "voice": "en-US-AriaNeural", "rate": "+10%", "startSec": 1.6,
     "text": "Critical alert. Checkout timeout. Production. Please acknowledge."},
    {"id": "02_wojak_wake", "speaker": "wojak", "voice": "en-GB-RyanNeural", "rate": "+5%", "startSec": 6.4,
     "text": "Two forty-seven AM... wait, why did checkout latency jump to eight seconds?"},
    {"id": "03_narrator_call", "speaker": "narrator", "voice": "en-US-AndrewMultilingualNeural", "rate": "+8%", "startSec": 10.6,
     "text": "Five minutes later, the team jumped on an emergency call."},
    {"id": "04_lead_ask", "speaker": "lead", "voice": "en-US-ChristopherNeural", "rate": "+5%", "startSec": 14.0,
     "text": "Dev, what changed in tonight's deploy?"},
    {"id": "05_dev_admit", "speaker": "dev", "voice": "en-GB-RyanNeural", "rate": "+8%", "startSec": 16.5,
     "text": "Nothing! I just set the Redis cache TTL to sixty seconds so prices stay fresh."},
    {"id": "06_narrator_grafana", "speaker": "narrator", "voice": "en-US-AndrewMultilingualNeural", "rate": "+8%", "startSec": 21.8,
     "text": "Let's check Grafana. Filter for checkout errors and cache misses."},
    {"id": "07_narrator_spike", "speaker": "narrator", "voice": "en-US-AndrewMultilingualNeural", "rate": "+8%", "startSec": 27.2,
     "text": "Every single minute, right on the zero-second mark, database queries spike to fourteen hundred per second."},
    {"id": "08_narrator_stampede", "speaker": "narrator", "voice": "en-US-AndrewMultilingualNeural", "rate": "+8%", "startSec": 34.8,
     "text": "That is a cache stampede. When every key expires at once, thousands of requests miss Redis together and slam Postgres."},
    {"id": "09_wojak_pool", "speaker": "wojak", "voice": "en-GB-RyanNeural", "rate": "+8%", "startSec": 43.2,
     "text": "Wait—so all twenty database connections jammed up instantly?"},
    {"id": "10_narrator_fix", "speaker": "narrator", "voice": "en-US-AndrewMultilingualNeural", "rate": "+8%", "startSec": 47.4,
     "text": "Yep. Add random jitter to the TTL, redeploy, and watch the connection pool drain clean."},
    {"id": "11_narrator_end", "speaker": "narrator", "voice": "en-US-AndrewMultilingualNeural", "rate": "+0%", "startSec": 54.4,
     "text": "Three oh four AM. Incident resolved."},
]


async def synth_line(item):
    mp3_path = os.path.join(AUDIO_DIR, f"{item['id']}.mp3")
    wav_path = os.path.join(AUDIO_DIR, f"{item['id']}.wav")
    comm = edge_tts.Communicate(item["text"], item["voice"], rate=item["rate"], boundary="WordBoundary")
    words = []
    with open(mp3_path, "wb") as f:
        async for chunk in comm.stream():
            if chunk["type"] == "audio":
                f.write(chunk["data"])
            elif chunk["type"] == "WordBoundary":
                words.append({
                    "word": chunk["text"],
                    "offsetSec": round(chunk["offset"] / 10_000_000, 3),
                    "durationSec": round(chunk["duration"] / 10_000_000, 3),
                })

    # Convert + trim trailing silence + loudnorm to -15.5 LUFS
    subprocess.run([
        FFMPEG, "-y", "-i", mp3_path,
        "-af", "silenceremove=stop_periods=-1:stop_duration=0.25:stop_threshold=-45dB,loudnorm=I=-15.5:LRA=3.5:TP=-1.0",
        "-ar", "44100", "-ac", "1", wav_path
    ], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    os.remove(mp3_path)

    with wave.open(wav_path, "rb") as w:
        dur = round(w.getnframes() / w.getframerate(), 3)

    return {
        "id": item["id"],
        "speaker": item["speaker"],
        "startSec": item["startSec"],
        "durationSec": dur,
        "endSec": round(item["startSec"] + dur, 3),
        "text": item["text"],
        "file": f"audio/{item['id']}.wav",
        "words": words,
    }


def save_wav(path, samples, sr=44100):
    samples = np.clip(samples, -1.0, 1.0)
    pcm = (samples * 32767).astype(np.int16)
    with wave.open(path, "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(sr)
        w.writeframes(pcm.tobytes())


def generate_sfx():
    sr = 44100

    # 1. pager.wav: two-tone digital alert chime
    t = np.linspace(0, 0.45, int(sr * 0.45), False)
    env = np.exp(-t * 8)
    tone = 0.35 * np.sin(2 * np.pi * 880 * t) * (t < 0.18) + 0.35 * np.sin(2 * np.pi * 1175 * t) * (t >= 0.18)
    save_wav(os.path.join(SFX_DIR, "pager.wav"), tone * env)

    # 2. pop.wav: crisp UI click / ripple pop
    t = np.linspace(0, 0.08, int(sr * 0.08), False)
    freq = np.linspace(550, 180, len(t))
    sig = 0.45 * np.sin(2 * np.pi * np.cumsum(freq) / sr) * np.exp(-t * 55)
    save_wav(os.path.join(SFX_DIR, "pop.wav"), sig)

    # 3. keytick.wav: subtle mechanical keyboard tick
    t = np.linspace(0, 0.035, int(sr * 0.035), False)
    rng = np.random.default_rng(42)
    noise = rng.normal(0, 0.25, len(t))
    thump = 0.3 * np.sin(2 * np.pi * 320 * t)
    sig = (noise + thump) * np.exp(-t * 120)
    save_wav(os.path.join(SFX_DIR, "keytick.wav"), sig)

    # 4. whoosh.wav: smooth camera zoom / transition air swoosh
    t = np.linspace(0, 0.35, int(sr * 0.35), False)
    rng = np.random.default_rng(7)
    raw = rng.normal(0, 1, len(t))
    # simple moving average lowpass
    kernel = np.ones(45) / 45
    lp = np.convolve(raw, kernel, mode="same")
    env = np.sin(np.pi * t / 0.35) ** 1.6
    save_wav(os.path.join(SFX_DIR, "whoosh.wav"), lp * env * 0.35)

    # 5. alarm_blip.wav: short urgent error pulse
    t = np.linspace(0, 0.22, int(sr * 0.22), False)
    sig = 0.3 * np.sin(2 * np.pi * 440 * t) * np.exp(-t * 16)
    save_wav(os.path.join(SFX_DIR, "alarm_blip.wav"), sig)

    # 6. resolved.wav: gentle warm two-note resolution chime
    t = np.linspace(0, 0.65, int(sr * 0.65), False)
    n1 = np.sin(2 * np.pi * 523.25 * t) * np.exp(-t * 6)
    n2 = np.sin(2 * np.pi * 659.25 * np.maximum(t - 0.12, 0)) * np.exp(-np.maximum(t - 0.12, 0) * 5) * (t >= 0.12)
    save_wav(os.path.join(SFX_DIR, "resolved.wav"), 0.28 * (n1 + n2))


async def main():
    generate_sfx()
    results = []
    for item in LINES:
        res = await synth_line(item)
        results.append(res)
        print(f"{res['id']}: start={res['startSec']}s dur={res['durationSec']}s end={res['endSec']}s words={len(res['words'])}")
    out_json = os.path.join(DATA_DIR, "audio_manifest.json")
    with open(out_json, "w", encoding="utf-8") as f:
        json.dump({"fps": 30, "durationSec": 60, "lines": results}, f, indent=2)
    print("Wrote", out_json)


if __name__ == "__main__":
    asyncio.run(main())
