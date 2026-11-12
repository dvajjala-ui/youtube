"""Rebuild the reading collection without modifying any source file."""
from pathlib import Path
import csv
import hashlib
import os
import re
import subprocess
from urllib.parse import quote

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / 'consolidated'

def git(*args):
    return subprocess.check_output(['git', *args], cwd=ROOT).decode('utf-8').strip()

def write(name, text):
    (OUT / name).write_text(text, encoding='utf-8', newline='\n')

def csvwrite(name, columns, rows):
    with (OUT / name).open('w', encoding='utf-8', newline='') as f:
        writer = csv.DictWriter(f, fieldnames=columns)
        writer.writeheader()
        writer.writerows(rows)

def family(p):
    if p.startswith('docs/archive/Animated-Tech-Channel/'): return '03-animation-production-kit'
    if p.startswith('docs/archive/'): return '01-early-plans-and-alternatives'
    if p.startswith('docs/Animated-Tech-Channel/'): return '03-animation-production-kit'
    if p.startswith('docs/playbook/'): return '04-channel-playbook'
    if p.startswith('docs/studio/') or p.startswith('infra/'): return '05-client-studio-and-compute'
    if p.startswith('docs/'): return '02-channel-research-and-topics'
    if p.startswith('episodes/'): return '06-episode-content-and-prototypes'
    if p.startswith('studio/'): return '07-shared-production-system'
    if p.startswith('clients/') or p.startswith('site/'): return '08-portfolio-and-site'
    if p.startswith('qwen/'): return '09-qwen-reference-study'
    if p.startswith('gemini/'): return '10-gemini-engine-alternatives'
    if p.startswith('newV2/'): return '11-newV2-hybrid-production'
    return '12-repository-support'

def selected(p):
    path = Path(p)
    if path.suffix.lower() in {'.md', '.txt', '.csv'}: return True
    return path.suffix == '.json' and path.name not in {'package.json', 'package-lock.json', 'tsconfig.json'}

def main():
    files = sorted(p for p in git('ls-files').splitlines() if not p.startswith('consolidated/'))
    sources = sorted((p for p in files if selected(p)), key=lambda p: (family(p), p))
    head = git('rev-parse', 'HEAD')
    rows, revisions = [], []
    book = ['# Complete planning and content collection\n',
            f'Snapshot base: `{head}`. Original source text follows without editorial deletion.\n',
            'This is an archive, not an endorsement of old prices, claims, instructions, or rankings. '
            'Editorial navigation is in README.md. Use source links for working relative links.\n']
    headings = ['# Idea and section index\n', 'All Markdown headings are indexed, including competing and archived proposals. Full bodies are preserved in the collection.\n']
    index = ['# Source catalogue\n', f'Base commit: `{head}`. Dates below are Git commit dates, not verified authorship dates.\n',
             '| Family | Source | First tracked (following renames) | Last revision | SHA-256 |',
             '|---|---|---|---|---|']
    for p in sources:
        data = (ROOT / p).read_bytes()
        dest = OUT / 'sources' / p
        dest.parent.mkdir(parents=True, exist_ok=True)
        dest.write_bytes(data)
        digest = hashlib.sha256(data).hexdigest()
        log = git('log', '--follow', '--format=%H|%aI|%s', '--', p).splitlines()
        newest = log[0].split('|', 2) if log else ['', '', '']
        oldest = log[-1].split('|', 2) if log else ['', '', '']
        row = dict(family=family(p), path=p, sha256=digest, bytes=len(data), first_commit=oldest[0],
                   first_git_date=oldest[1], latest_commit=newest[0], latest_git_date=newest[1])
        rows.append(row)
        for record in log:
            commit, date, subject = record.split('|', 2)
            revisions.append(dict(path=p, commit=commit, git_date=date, subject=subject,
                                  commit_url=f'https://github.com/dvajjala-ui/youtube/commit/{commit}'))
        index.append(f'| {family(p)} | [{p}](../{quote(p)}) · [snapshot](sources/{quote(p)}) | {oldest[1][:10]} `{oldest[0][:7]}` | {newest[1][:10]} `{newest[0][:7]}` | `{digest}` |')
        text = data.decode('utf-8-sig')
        book += ['\n---\n', f'## Source: {p}\n', f'[Original](../{quote(p)}) · [Exact snapshot](sources/{quote(p)})\n']
        if p.endswith('.md'):
            book.append(text)
            headings.append(f'\n## [{p}](../{quote(p)})\n')
            in_fence = False
            for line in text.splitlines():
                if line.lstrip().startswith(('```', '~~~')): in_fence = not in_fence
                if not in_fence and re.match(r'^#{1,6}\s', line):
                    headings.append('- ' + re.sub(r'^#+\s*', '', line))
        else:
            fence = '`' * max(4, max((len(m.group()) + 1 for m in re.finditer(r'`+', text)), default=4))
            book.extend([fence + Path(p).suffix[1:], text, fence])
    write('all-plans-and-content.md', '\n'.join(book) + '\n')
    write('idea-index.md', '\n'.join(headings) + '\n')
    write('source-catalogue.md', '\n'.join(index) + '\n')
    csvwrite('source-manifest.csv', list(rows[0]), rows)
    csvwrite('revision-history.csv', list(revisions[0]), revisions)
    inventory = [dict(path=p, family=family(p), role='preserved content' if selected(p) else 'linked code, config or asset',
                      sha256=hashlib.sha256((ROOT / p).read_bytes()).hexdigest()) for p in files]
    csvwrite('repository-inventory.csv', list(inventory[0]), inventory)
    nav = ['# All repository files\n', 'Every tracked file outside this collection is listed, including code, reference images, configuration and infrastructure.\n']
    for p in files: nav.append(f'- [{p}](../{quote(p)}) — {family(p)}')
    write('repository-index.md', '\n'.join(nav) + '\n')
    media = []
    for base, dirs, names in os.walk(ROOT):
        dirs[:] = sorted(d for d in dirs if d not in {'.git', 'node_modules', 'consolidated', '.next', '.venv', 'venv'})
        for name in sorted(names):
            path = Path(base) / name
            if path.suffix.lower() not in {'.mp4', '.webm', '.mov', '.wav', '.mp3', '.srt', '.vtt'}: continue
            p = path.relative_to(ROOT).as_posix()
            media.append(dict(path=p, bytes=path.stat().st_size, tracked=p in files,
                              sha256=hashlib.sha256(path.read_bytes()).hexdigest(),
                              creation_version='unverified; see version-catalogue.md for path-based association'))
    if media: csvwrite('local-media-inventory.csv', list(media[0]), media)
    write('coverage.md', f'# Coverage verification\n\nBase commit: `{head}`\n\n'
          f'- {len(files)} tracked source files indexed.\n- {len(sources)} planning/content files copied byte for byte.\n'
          f'- {len(revisions)} file-revision entries retained in revision-history.csv.\n'
          f'- {len(media)} local media/caption files indexed; media binaries are not copied or uploaded.\n\n'
          'The collection includes all tracked Markdown, text and CSV files, plus content JSON such as scripts, '
          'timing, scene examples, themes and audition results. Package/lock/TypeScript configuration JSON, code '
          'and binary reference assets remain linked in the complete repository index. Dependencies, ignored '
          'secrets and generated build caches are outside the source collection. Earlier document bodies remain '
          'available through the recorded Git revisions; the combined book contains the current source bodies.\n')
    for row in rows:
        assert (OUT / 'sources' / row['path']).read_bytes() == (ROOT / row['path']).read_bytes(), row['path']
    assert len(rows) == len(sources)
    print(f'Verified {len(rows)} exact source copies; indexed {len(files)} tracked files and {len(media)} local media files.')

if __name__ == '__main__': main()
