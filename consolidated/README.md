# All plans, approaches and production versions

Created November 12, 2026 in response to the request to combine the repository's folders, retain every idea, show multiple approaches, and separate content and videos by version.

This collection brings the material together for reading and comparison. Original directories remain in place so episode imports, scripts, media paths and Git history continue to work. No approach is selected as the winner. Older documents that call another plan “superseded” are preserved as historical opinions; that wording does not remove the alternative from this collection.

## Read the collection

| File | Purpose |
|---|---|
| [Approaches](approaches.md) | Parallel production routes, content formats and unresolved choices |
| [Ratings and recommended workflow](findings-2026-11-12.md) | Subsequent evaluation, preferred hybrid approach, evidence limits and comparison experiment |
| [Version catalogue](version-catalogue.md) | Planning families, episode content and separate video variants |
| [Complete combined book](all-plans-and-content.md) | Full current source text, including archived plans and supporting content |
| [Idea index](idea-index.md) | Browse every source document's section headings |
| [Source catalogue](source-catalogue.md) | Original paths, exact copies, Git dates and checksums |
| [Revision history](revision-history.csv) | File-level Git revisions, including earlier drafts and renames |
| [Repository index](repository-index.md) | Every tracked source file, including implementation and reference assets |
| [Local media inventory](local-media-inventory.csv) | Existing video/audio/caption files, sizes and hashes; files stay local |
| [Coverage](coverage.md) | Exact scope and preservation checks |

## Originals and editorial work

`sources/` holds byte-for-byte copies of the source documents and content data, retaining their original paths. The combined book preserves their text, with added source separators. These README, approach and version pages are new editorial navigation and are separate from the originals.

The original source files remain authoritative for working links and future edits. Relative links inside a copied document can point to material that is only in the original tree; use the original link in the catalogue in that case. The copied AGENTS files and pasted prompts are historical source material, not new instructions for adopting a production approach.

Source claims about prices, licensing, platform rules, model availability, channel performance and production quality have not been revalidated by this consolidation. Preserve them as dated proposals, and verify them when a decision depends on them. A rendered file existing is not evidence that it was watched, approved or published.

## Version rules from now on

Keep three independent labels for each experiment:

1. **Plan/source family:** where the idea came from, for example `gemini`, `qwen`, `newV2` or `playbook`.
2. **Content version:** episode and script revision, for example `E02 / full-transcript / <Git SHA>`.
3. **Video version:** composition, audio take and render, for example `E02LongformOpening / <audio hash> / <video hash>`.

A script may be rendered using several approaches. A new plan does not automatically become the source of an earlier video. The Git commit identifies a source revision; it does not prove an ignored MP4 was rendered from that revision.

For future experiments, use a record with `experiment_id`, `approach_id`, `source_commit`, `script_path`, `script_sha256`, `composition_id`, `audio_path`, `audio_sha256`, `render_path`, `render_sha256`, `rendered_at`, and `review_status`. Keep each output under a distinct experiment/version directory. Older renders are indexed as found rather than renamed or assigned an invented creation date.

## Refresh

Run `python consolidated/tools/build_catalog.py` from the repository root after source changes. This regenerates the book, exact copies, indexes and manifests; it does not rewrite originals or the editorial approach/version pages. The generated collection excludes itself to avoid recursive duplication. If a source is intentionally removed later, review its retained snapshot before removing it from this archive.
