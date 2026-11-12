# Planning families, content versions and video variants

Catalogue assembled November 12, 2026. Labels below organize the material; they do not rename the original files. Commit dates record repository activity, not necessarily the time an idea or media file was created.

## Planning families

| Family | Location | Version evidence and relationship |
|---|---|---|
| Early plans and pasted ideas | [docs/archive](../docs/archive/) | Earlier sources were archived during consolidation. Retain their options even when later docs call them superseded. Per-file history follows renames. |
| Channel research and topic planning | [docs](../docs/) | Dated research, voice, topics, finance, risk and build logs; retain distinct claims and assumptions. |
| Animation production kit | [retained kit](../docs/Animated-Tech-Channel/) and [archived kit](../docs/archive/Animated-Tech-Channel/) | One planning family split between active and archive folders; templates, fictional pilot and automation ideas remain together in the catalogue. |
| Simplified channel playbook | [docs/playbook](../docs/playbook/) | Consolidation commit `e3c6c1b`; later character-led study is a distinct addition. |
| Client studio and compute | [docs/studio](../docs/studio/), [infra](../infra/) | Business expansion includes `96a83a8`; compute plans are separate supporting work, not new episode versions. |
| Shared production system | [studio](../studio/) | Extraction commit `30846dc`; later character and voice additions support multiple episodes. |
| Portfolio and site | [clients](../clients/), [site](../site/) | Scaffold commit `2644071`; client work is not evidence of a completed channel episode. |
| Qwen analysis/reference schema | [qwen](../qwen/) | `c087a35` introduces research; `d9522d8` adds the cold-open work. Reference screenshots stay linked in their original folders. |
| Gemini architecture alternatives | [gemini](../gemini/) | Main commit `70b7dd6`; multiple engine designs and sample code, not proof of rendered episodes. |
| newV2 supplied research | [newV2](../newV2/) | Main commit `c8dc76e`; hybrid studio proposal and initial findings. No video is automatically assigned to this plan. |

See [source catalogue](source-catalogue.md) for exact per-file first/latest Git dates and [revision history](revision-history.csv) for earlier revisions. Branches can contain different commits for the same document; this collection indexes the current checked-out main history.

## Content and video variants

The links identify source associations. Local media exists outside Git in many cases. A filename/composition match is not a verified render provenance record; audio quality and finished-video acceptance were not evaluated during this consolidation.

| Catalogue ID | Content and source version | Composition/video association | State recorded by this catalogue |
|---|---|---|---|
| PILOT-race-condition | [Brief/script/storyboard](../docs/archive/Animated-Tech-Channel/pilot/) | Original “Two Customers Bought the Last Laptop” planning set | Planning content retained; do not confuse with either real incident |
| E01-short | [E01 script](../episodes/E01-regex-outage/script.md), [narration](../episodes/E01-regex-outage/narration/segments.json), [source](../episodes/E01-regex-outage/composition/src/Short.tsx) | `E01Short`; vertical Cloudflare regex story | Source composition exists; local output listing is in media inventory |
| E01-longform-plan | Long-form beat map in the E01 script | Separate proposed horizontal episode | Current E01 Root registers `E01Short`; do not label the Short as a completed long-form video |
| E02-short | [Short script](../episodes/E02-atlassian-site-deletion/short-voiceover.txt), [narration](../episodes/E02-atlassian-site-deletion/narration/segments.json) | `E02Short`; `composition/out/e02-atlassian-short.mp4` | Separate vertical variant |
| E02-host-night | [Host notes](../episodes/E02-atlassian-site-deletion/host/README.md), [host takes](../episodes/E02-atlassian-site-deletion/host/narration/segments.json) | `E02HostOpening`; `composition/out/e02-host-opening.mp4` | Horizontal character-led opening, separate from the cold open |
| E02-host-paper | Same host content with different visual defaults | `E02HostPaper` in [Root](../episodes/E02-atlassian-site-deletion/composition/src/Root.tsx) | Registered visual alternative; a distinct exported video has not been established |
| E02-cold-open | [Qwen demo notes](../qwen/demo-cold-open.md), [cold-open script/takes](../episodes/E02-atlassian-site-deletion/coldopen/segments.json) | `E02ColdOpen`; `composition/out/e02-cold-open.mp4`; source addition `d9522d8` | Consequence-first landscape variant; keep its audio/clock separate |
| E02-full-content | [Full transcript](../episodes/E02-atlassian-site-deletion/full-transcript.md), [production plan](../episodes/E02-atlassian-site-deletion/production-plan.md), [review](../episodes/E02-atlassian-site-deletion/full-video-production-review.md), [manifest](../episodes/E02-atlassian-site-deletion/longform/narration/segments.json) | Full-episode content, distinct from opening-only renders | Draft revisions include `8d5e5fc`, `37259c3`, `ef8766c`; preserve word-count/runtime changes in history |
| E02-longform-opening | [Opening source](../episodes/E02-atlassian-site-deletion/composition/src/LongformOpening.tsx), [timing/audio data](../episodes/E02-atlassian-site-deletion/composition/src/data/longform-opening.json) | `E02LongformOpening`; `composition/out/e02-longform-opening.mp4`; source addition `1976cc8` | Opening-only variant using the local narration workflow described in the production plan; not the full episode |
| CLIENT-reel-01 | [Reel script](../clients/_portfolio/reel-01/script.md), brand, narration and timing alongside it | `Main` in the reel composition; inspect media inventory for local exports | Independent client/portfolio lane |
| CLIENT-explainer-01 | [Explainer project](../clients/_portfolio/explainer-01/) | Composition scaffold | Keep as a separate scaffold; this catalogue does not claim a finished render |
| INDIA-candidates | Zerodha and other candidates in the character-led playbook and topic bank | No assigned video version | Content ideas, not completed episodes |

## Historical content versus historical video

Git stores earlier script, scene and manifest versions. The revision CSV records each relevant commit and links its change page, including rename history. Use that commit's tree to recover the body at that point; the combined book contains the current bodies, not a silent mixture of all drafts.

Ignored videos are not recoverable from Git just because their source code is committed. The media inventory records each currently present file's path, size and SHA-256. It does not invent a render date or source commit from filesystem timestamps. Preserve an older exported file before rerendering to the same filename.

Future video experiments should record the exact content revision, approach ID, audio take and render hash using the version fields in [README](README.md). That will allow fair comparisons between approaches using the same script and clear separation between genuinely different script versions.
