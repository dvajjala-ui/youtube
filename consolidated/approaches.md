# Multiple approaches, retained side by side

This is editorial navigation, not a replacement for the full ideas in the [combined book](all-plans-and-content.md). Tool names and proposals below come from the preserved plans; they are not newly verified capability, price or license claims. The approach IDs are catalogue labels, not quality scores or a chronological ranking.

## Production approaches

| ID | Approach | Workflow and intended use | Tradeoff to compare | Source families |
|---|---|---|---|---|
| A01 | Recorded explanation and manual editing | Human narration, real demonstrations, Excalidraw/Figma diagrams, OBS/captures, Premiere or another editor; manually time highlights and zooms | Direct performance and editing control versus repeated manual work | Early archived plans, live-feel research |
| A02 | Programmatic technical explainer | Script, TTS or recorded voice, word timings, Remotion terminals/diagrams/charts/captions, final render | Precise editable interfaces and reproducible timing; character acting must be separately designed | Playbook, E01, shared studio, Gemini |
| A03 | Character-led Remotion cutouts | Original layered artwork, pose swaps, brows/eyes/hands, dialogue, room/call/chat scenes, technical inserts | Reusable deterministic shots; more custom art and acting work than panel animation | Playbook 07, E02 host/opening, Qwen |
| A04 | Dedicated 2D character animation plus technical overlays | Moho or Cartoon Animator character work; Remotion technical layers; DaVinci Resolve/Premiere assembly | More animation tooling; additional learning, project formats and compositing | newV2 |
| A05 | Free drawing/rigging tools plus compositing | Krita drawn inserts, Inkscape assets, OpenToonz mesh/pose experiments; combine with technical screens | Editable assets without relying on a paid character tool; drawing and animation effort remains | Playbook 07 and related animation research |
| A06 | Recorded puppet performance | Adobe Character Animator or an acted take drives the performance, followed by manual adjustment and screen inserts | Direct human timing and reactions; puppet preparation and takes | Playbook 07, archived tool comparisons |
| A07 | Generative motion as a supporting layer | Wan/ComfyUI motion transfer or generated B-roll; keep accurate text and interfaces in separate layers | Potentially richer isolated motion; consistency, editability and compute need testing | newV2, studio tools, archived Grok/Adobe comparisons |
| A08 | Primarily AI-generated video | Use video generators to produce scene footage and assemble a story | Retain as an experimental route; long-form continuity and technical text remain questions raised by the plans | newV2 three-approach comparison, archived tool discussions |
| A09 | Python/Manim technical animation | Script and alignment data drive diagrams, algorithm sequences and mathematical explanations | Alternative programming/animation model; integration and reusable UI need work | Gemini engine blueprint |
| A10 | Motion Canvas/Revideo and other web engines | TypeScript scenes or alternative HTML/web animation pipelines, then encode video | Compare timing, authoring, render automation and licensing rather than assuming a migration helps | Gemini, studio tools (including HyperFrames proposal) |
| A11 | Lightweight image/video assembly | Python/PIL, FFmpeg, MoviePy/editly, narrated cards, captures and text overlays | Simpler assembly; elaborate acting or interactive-looking interfaces need additional work | Gemini, studio tools |
| A12 | Client-video production system | Brief, brand theme, approved copy, reusable scenes, aspect-ratio variants, delivery and portfolio | Optimizes for client revisions and formats; a separate business/content lane from documentary episodes | docs/studio, clients, site, infra |

The routes can be combined shot by shot. For example A04 characters can appear alongside A02 terminals, or A09 can supply an explanatory insert. This catalogue preserves the full-AI and manual routes even where another source argues against them.

## Content approaches are a separate choice

| Content lane | Ideas retained | Source entry points |
|---|---|---|
| Sourced incident documentary | Cloudflare regex outage, Atlassian deletion/recovery, India incident candidates, postmortem evidence and chronology | episodes, docs topic bank, playbook 07 |
| Fictional engineering story | Last-item race condition, invented teams and incidents, humor and conversations, explicit fiction framing | Archived pilot and original production kit |
| Dramatized reconstruction | Documented mechanism and impact with original fictional cast, reconstructed calls/chat/UI | E02 production plan and Qwen analysis |
| Concept-first engineering lesson | Authentication, architecture, algorithms and failure/fix demonstrations | Channel research, topic bank, original idea library |
| Reproducible technical investigation | Show the failure and fix with a downloadable lab/repository | E01 demo-lab, differentiation plans |
| Shorts/reels | Short standalone stories or excerpts, vertical framing and burned captions | E01/E02 Shorts, portfolio reel, playbook |
| Client explainer/product/launch | Branded explainers, reels, demos and aspect-ratio variants | Studio business/pipeline plans and portfolio |

## Keep these alternatives open

| Decision | Competing ideas preserved |
|---|---|
| Narration | Own voice; Cartesia; ElevenLabs; local Kokoro; Qwen3-TTS/CosyVoice; other candidates recorded in the studio survey. Audition versus production licensing remain separate questions. |
| Timing | Native TTS word timestamps; forced alignment such as WhisperX; manually authored cue tracks; sentence timing for prototypes. |
| Mouth/acting | Audio amplitude; timed mouth shapes/Rhubarb; hand-authored expressions; puppet capture; dedicated rigs; motion transfer. |
| Art direction | Dark technical panels; illustrated night shift; warm paper; photo-textured documentary; original cutout cast; alternative palettes in the source docs. |
| Sound | No music; sparse effects; ambience; ducked music bed; silence at reveals. |
| Finishing | All-in-Remotion mix; Premiere finish; Resolve finish; FFmpeg assembly. |
| Format | Vertical Shorts; horizontal long-form; square/client variants; different duration and frame-rate proposals. |
| Infrastructure | Local rendering; Oracle render box; free/cloud compute candidates; GitHub Actions; parallel production proposals. |
| Commercial direction | Own channel; client studio; portfolio; career inbound; sponsorships; advertising; other monetization ideas and their assumptions. |
| Publishing | Different cadences, title/thumbnail grammar, original branding, India/English/Hinglish audience options, distribution ideas. |
| Quality control | Source ledger, rights manifest, reference study, auditions, animatic, sampled frames, full watch-through, phone readability, pilot acceptance and review scorecards. |

For details omitted from this overview, the [idea index](idea-index.md) exposes all document headings and the combined book retains every current source body. This overview deliberately does not settle contradictions or silently adopt a source's “final” decisions.
