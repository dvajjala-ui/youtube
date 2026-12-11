import asyncio
import json
import os
import subprocess
import wave
import edge_tts
import numpy as np

ROOT = r"F:\dwarkesh\you\tajpouria-proto"
FFMPEG = r"C:\Users\dwarkesh.vajjala\.gemini\antigravity\brain\948ee33c-2e1a-47b3-b969-7d3effee7667\scratch\bin\ffmpeg.exe"
AUDIO_DIR = os.path.join(ROOT, "public", "audio")
HUMAN_DIR = os.path.join(ROOT, "public", "human_narrator")
SFX_DIR = os.path.join(ROOT, "public", "sfx")
DATA_DIR = os.path.join(ROOT, "src", "data")
os.makedirs(AUDIO_DIR, exist_ok=True)
os.makedirs(HUMAN_DIR, exist_ok=True)
os.makedirs(SFX_DIR, exist_ok=True)
os.makedirs(DATA_DIR, exist_ok=True)

# Note: Drop your own recorded human WAVs matching "<id>.wav" into public/human_narrator/
# and rerun this script to replace the narrator TTS baseline seamlessly.
LINES = [
    {"id": "01_alert", "speaker": "pager", "voice": "en-US-AriaNeural", "rate": "+6%", "pitch": "+0Hz",
     "text": "Critical alert. Checkout timeout. Production. Please acknowledge."},
    {"id": "02_wojak_wake", "speaker": "wojak", "voice": "en-GB-RyanNeural", "rate": "+2%", "pitch": "-2Hz",
     "text": "Two forty-seven AM... wait, why did checkout latency spike to eight seconds?"},
    {"id": "03_narrator_intro", "speaker": "narrator", "voice": "en-US-AndrewMultilingualNeural", "rate": "+2%", "pitch": "+0Hz",
     "text": "Meet Sam. Six hours ago, he promised himself nothing ever breaks on a Friday night."},
    {"id": "04_wojak_jinx", "speaker": "wojak", "voice": "en-GB-RyanNeural", "rate": "+4%", "pitch": "+0Hz",
     "text": "Wait... did you just jinx my on-call shift?"},
    {"id": "05_narrator_store", "speaker": "narrator", "voice": "en-US-AndrewMultilingualNeural", "rate": "+2%", "pitch": "+0Hz",
     "text": "Out in production, customers could not pay. Every minute this dragged on, checkout revenue was flatlining."},
    {"id": "06_narrator_call", "speaker": "narrator", "voice": "en-US-AndrewMultilingualNeural", "rate": "+3%", "pitch": "+0Hz",
     "text": "Five minutes later, the team jumped on an emergency call."},
    {"id": "07_alex_stripe", "speaker": "alex", "voice": "en-US-ChristopherNeural", "rate": "+2%", "pitch": "-2Hz",
     "text": "First suspect: Stripe API. Third-party payment webhooks always flake at night."},
    {"id": "08_alex_not_stripe", "speaker": "alex", "voice": "en-US-ChristopherNeural", "rate": "+3%", "pitch": "+0Hz",
     "text": "Wait—Stripe responded in ninety-six milliseconds, and the database query took four. So what is eating eight full seconds?"},
    {"id": "09_dev_admit", "speaker": "dev", "voice": "en-GB-RyanNeural", "rate": "+4%", "pitch": "+2Hz",
     "text": "Okay... I did push one tiny change. I set the Redis cache TTL to sixty seconds so prices stay fresh."},
    {"id": "10_narrator_grafana", "speaker": "narrator", "voice": "en-US-AndrewMultilingualNeural", "rate": "+2%", "pitch": "+0Hz",
     "text": "Let's check Grafana and filter for checkout cache misses."},
    {"id": "11_narrator_spike", "speaker": "narrator", "voice": "en-US-AndrewMultilingualNeural", "rate": "+2%", "pitch": "+0Hz",
     "text": "Look at that pattern. Every single minute, right on the zero-second mark, database queries jump to fourteen hundred per second."},
    {"id": "12_narrator_analogy", "speaker": "narrator", "voice": "en-US-AndrewMultilingualNeural", "rate": "+1%", "pitch": "-1Hz",
     "text": "Here is why sixty seconds broke everything. Imagine twenty turnstiles outside a stadium. Normally ten fans arrive per minute and walk right through. Now imagine every ticket expires at midnight—all two thousand fans sprint together, and every single gate jams shut."},
    {"id": "13_narrator_stampede", "speaker": "narrator", "voice": "en-US-AndrewMultilingualNeural", "rate": "+3%", "pitch": "+0Hz",
     "text": "That is a cache stampede. Every key expires at the exact same second, so thousands of requests miss Redis together and slam Postgres."},
    {"id": "14_wojak_pool", "speaker": "wojak", "voice": "en-GB-RyanNeural", "rate": "+5%", "pitch": "+2Hz",
     "text": "Wait—so all twenty database connections locked up at the same second?"},
    {"id": "15_narrator_fix", "speaker": "narrator", "voice": "en-US-AndrewMultilingualNeural", "rate": "+2%", "pitch": "+0Hz",
     "text": "Yep. Add random jitter to the TTL, redeploy, and watch the connection pool drain clean."},
    {"id": "16_narrator_end", "speaker": "narrator", "voice": "en-US-AndrewMultilingualNeural", "rate": "-3%", "pitch": "-1Hz",
     "text": "Three oh four AM. Incident resolved."},
]


async def synth_line(item):
    wav_path = os.path.join(AUDIO_DIR, f"{item['id']}.wav")
    human_override = os.path.join(HUMAN_DIR, f"{item['id']}.wav")

    if item["speaker"] == "narrator" and os.path.isfile(human_override):
        subprocess.run([
            FFMPEG, "-y", "-i", human_override,
            "-af", "loudnorm=I=-15.5:LRA=3.5:TP=-1.0",
            "-ar", "44100", "-ac", "1", wav_path
        ], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        source_mode = "human_override"
        words = []
    else:
        mp3_path = os.path.join(AUDIO_DIR, f"{item['id']}.mp3")
        comm = edge_tts.Communicate(
            item["text"], item["voice"], rate=item["rate"], boundary="WordBoundary"
        )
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
        subprocess.run([
            FFMPEG, "-y", "-i", mp3_path,
            "-af", "silenceremove=start_periods=1:start_duration=0.05:start_threshold=-45dB:stop_periods=-1:stop_duration=0.22:stop_threshold=-45dB,loudnorm=I=-15.5:LRA=3.5:TP=-1.0",
            "-ar", "44100", "-ac", "1", wav_path
        ], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        os.remove(mp3_path)
        source_mode = "tts"

    with wave.open(wav_path, "rb") as w:
        dur = round(w.getnframes() / w.getframerate(), 3)

    return {
        "id": item["id"],
        "speaker": item["speaker"],
        "source": source_mode,
        "durationSec": dur,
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


def generate_sfx_and_ambience():
    sr = 44100

    # PagerDuty alert chime
    t = np.linspace(0, 0.45, int(sr * 0.45), False)
    env = np.exp(-t * 8)
    tone = 0.35 * np.sin(2 * np.pi * 880 * t) * (t < 0.18) + 0.35 * np.sin(2 * np.pi * 1175 * t) * (t >= 0.18)
    save_wav(os.path.join(SFX_DIR, "pager.wav"), tone * env)

    # UI click pop
    t = np.linspace(0, 0.08, int(sr * 0.08), False)
    freq = np.linspace(550, 180, len(t))
    save_wav(os.path.join(SFX_DIR, "pop.wav"), 0.45 * np.sin(2 * np.pi * np.cumsum(freq) / sr) * np.exp(-t * 55))

    # Mechanical keytick
    t = np.linspace(0, 0.035, int(sr * 0.035), False)
    rng = np.random.default_rng(42)
    sig = (rng.normal(0, 0.25, len(t)) + 0.3 * np.sin(2 * np.pi * 320 * t)) * np.exp(-t * 120)
    save_wav(os.path.join(SFX_DIR, "keytick.wav"), sig)

    # Whoosh
    t = np.linspace(0, 0.35, int(sr * 0.35), False)
    raw = rng.normal(0, 1, len(t))
    lp = np.convolve(raw, np.ones(45) / 45, mode="same")
    save_wav(os.path.join(SFX_DIR, "whoosh.wav"), lp * (np.sin(np.pi * t / 0.35) ** 1.6) * 0.35)

    # Alarm blip
    t = np.linspace(0, 0.22, int(sr * 0.22), False)
    save_wav(os.path.join(SFX_DIR, "alarm_blip.wav"), 0.3 * np.sin(2 * np.pi * 440 * t) * np.exp(-t * 16))

    # Resolved two-note chime
    t = np.linspace(0, 0.65, int(sr * 0.65), False)
    n1 = np.sin(2 * np.pi * 523.25 * t) * np.exp(-t * 6)
    n2 = np.sin(2 * np.pi * 659.25 * np.maximum(t - 0.12, 0)) * np.exp(-np.maximum(t - 0.12, 0) * 5) * (t >= 0.12)
    save_wav(os.path.join(SFX_DIR, "resolved.wav"), 0.28 * (n1 + n2))

    # Subtle 120s dark tension ambient bed (soft 65Hz sub drone + gentle filtered air)
    dur_bed = 114.0
    t = np.linspace(0, dur_bed, int(sr * dur_bed), False)
    drone = 0.035 * np.sin(2 * np.pi * 65.41 * t) + 0.022 * np.sin(2 * np.pi * 98.0 * t)
    # Slow breathing LFO
    lfo = 0.65 + 0.35 * np.sin(2 * np.pi * 0.12 * t)
    air = np.convolve(rng.normal(0, 0.012, len(t)), np.ones(120) / 120, mode="same")
    fade = np.minimum(1.0, t / 2.0) * np.minimum(1.0, (dur_bed - t) / 2.5)
    save_wav(os.path.join(SFX_DIR, "ambience_bed.wav"), (drone * lfo + air) * fade)


async def main():
    generate_sfx_and_ambience()
    results = []
    # Assign deterministic sequential startSec with clean dramatic pauses
    gaps = [1.8, 0.45, 0.35, 0.25, 0.45, 0.55, 0.40, 0.55, 0.45, 0.50, 0.45, 0.60, 0.45, 0.35, 0.40, 2.20]
    cursor = 0.0
    for idx, item in enumerate(LINES):
        res = await synth_line(item)
        cursor += gaps[idx]
        res["startSec"] = round(cursor, 3)
        res["endSec"] = round(cursor + res["durationSec"], 3)
        res["startFrame"] = round(res["startSec"] * 30)
        res["durationFrames"] = round(res["durationSec"] * 30) + 4
        cursor = res["endSec"]
        results.append(res)
        print(f"{res['id']}: start={res['startSec']}s ({res['startFrame']}f) dur={res['durationSec']}s end={res['endSec']}s")

    total_sec = round(results[-1]["endSec"] + 3.0, 2)
    out_json = os.path.join(DATA_DIR, "audio_manifest.json")
    with open(out_json, "w", encoding="utf-8") as f:
        json.dump({"fps": 30, "durationSec": total_sec, "totalFrames": round(total_sec * 30), "lines": results}, f, indent=2)
    print(f"Total timeline: {total_sec}s ({round(total_sec * 30)} frames) -> {out_json}")


if __name__ == "__main__":
    asyncio.run(main())
