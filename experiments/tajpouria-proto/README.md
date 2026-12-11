# `@tajpouria`-Style Remotion Prototype

104-second production prototype (`1280×720`, `30 fps`, `3132` frames) demonstrating the reverse-engineered visual and narrative grammar:

- **PNG Character Sprite Pack + Lip-Sync Overlays (`public/sprites/`):** Chroma-keyed transparent poses (`pose_sleeping`, `pose_thinking`, `pose_startled`, `pose_crying`, `pose_zoomer_dev`) + aligned 3-state mouth PNGs (`mouth_closed`, `mouth_mid`, `mouth_open`).
- **Textured Blurred Room Plates (`public/bg/`):** Dark moonlit bedroom (`bg_bedroom.png`) and RGB-lit late-night desk (`bg_desk.png`) with film grain and vignette.
- **Google Meet Hybrid (`MeetCallScene`):** Photorealistic portrait (`portrait_alex_bw.png`) with overlaid 2D `· _ ·` eyes & animated mouth mask alongside illustrated cutout tiles, a **Stripe/DB False Lead** strike-out board, and a `ZoomCamera` code confession.
- **3D Perspective Tilt + Grafana Hover Scrub + Analogy Interlude:** `StorefrontTilt`, live-filtering `GrafanaExplore` with mouse-tracking spike tooltip, stark white-on-black `AnalogyInterlude` ("The Turnstile Problem"), and live `20`-slot Postgres pool drain (`StampedeDiagram`).

## Run the prototype

From `experiments/tajpouria-proto`, run `npm ci` and `npm run dev` to open Remotion Studio. Use `npm run render` to render the video to `out/tajpouria-proto.mp4`. The project includes the images, narration and sound effects used by the composition.

## Drop In Your Own Human Narrator Voice

To replace the narrator TTS baseline with your own recorded voice while keeping TTS for PagerDuty / side characters:

Install `edge-tts` and `numpy` with pip. Put FFmpeg on your PATH or set the `FFMPEG` environment variable to its executable path.

1. Record `.wav` files matching the narrator IDs in `src/data/audio_manifest.json` (`03_narrator_intro.wav`, `05_narrator_store.wav`, `06_narrator_call.wav`, `10_narrator_grafana.wav`, `11_narrator_spike.wav`, `12_narrator_analogy.wav`, `13_narrator_stampede.wav`, `15_narrator_fix.wav`, `16_narrator_end.wav`) into `public/human_narrator/`.
2. Re-run `python scripts/generate_audio.py` (it automatically detects `public/human_narrator/*.wav`, normalizes to `-15.5 LUFS`, and recalculates `src/data/audio_manifest.json`).
3. Render: `npm run render`.

## Rebuild the visual assets

Install `opencv-python`, `numpy` and `Pillow` with pip. Supply the source poses and portrait to rebuild the sprites, backgrounds and an inspection sheet under `out/asset_debug/`.

```sh
python scripts/build_visual_assets.py --sleeping sleeping.jpg --thinking thinking.jpg --alex alex.jpg
```
