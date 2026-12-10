#!/usr/bin/env python3
"""Construct one OCS-in-a-Kit mode (website | business | education) as a complete source tree.

    python scripts/construct.py --mode website --out ../staging/website [--build] [--report report.json]

The tree is written to a NEW directory and never into an existing one. Where it is published (a branch of this
repository now, a repository of its own later) is a separate step that only needs the finished tree.

Steps, in order (modes/<mode>/manifest.json decides the details):

  1. stage      copy the tracked files, leaving out the generated kit files
  2. kit        run apply_kit.py for the mode's kit with kit.build=kit
  3. delete     physically remove what the kit leaves out: a page that is only hidden is still public
  4. overlay    put the mode's replacement files (modes/<mode>/overlay/) over the shared ones
  5. config     edit _config.yml: kit name, build, no backend addresses
  6. prune      remove every file that reaches a backend the mode must not use, and every file that depends on one
  7. check      scan what is left; fail on a backend call, a secret, a forbidden file or a missing required file
  8. build      (--build) build with Jekyll and scan the published site

Exit status: 0 when every check passed, 1 when a check failed, 2 when the tree could not be constructed.
"""
import argparse
import json
import os
import re
import shutil
import subprocess
import sys

VERSION = 1
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

GENERATED = ['_config.kit.yml', '_data/kit.json', '_data/kit_features.json', 'assets/js/admin/catalog-fallback.js',
             '_sass/projects/_all.scss']
NEVER_COPIED = {'.git', '.claude', 'node_modules', '_site', '.jekyll-cache', '.sass-cache', 'venv', '.venv', '__pycache__'}
TEXT = ('.html', '.htm', '.md', '.markdown', '.yml', '.yaml', '.json', '.js', '.mjs', '.css', '.scss', '.rb', '.liquid', '.txt', '.xml')
THEME_LAYOUTS = {'default', 'home', 'page', 'post'}     # supplied by the remote minima theme

# A call to a backend, in source. Flask, Spring, the socket server and the live kit answer.
BACKEND = re.compile(
    r'pythonURI|javaURI|flask_local|spring_local|site\.kit\.backend|kit\.backend'
    r'|assets/js/api/|assets/js/login/|assets/api/|socket\.io|livekit'
    r'|/api/[a-z]|/mvc/|:8587|:8585', re.I)
# What a published page must not contain, wherever it came from
SITE_BACKEND = re.compile(r'pythonURI|javaURI|flask_local|spring_local|socket\.io|livekit|:8587|:8585|/mvc/', re.I)
SECRETS = [
    ('Google OAuth client id', re.compile(r'\d{8,}-[a-z0-9]{20,}\.apps\.googleusercontent\.com')),
    ('Google Analytics id', re.compile(r'\bG-[A-Z0-9]{8,}\b|\bUA-\d{4,}-\d+\b')),
    ('API key', re.compile(r'\bsk-[A-Za-z0-9_-]{20,}|\bAIza[0-9A-Za-z_-]{30,}')),
]


class ConstructionError(Exception):
    """The tree cannot be constructed (not that a check failed)."""


# ------------------------------------------------------------------ small helpers

def read(path):
    with open(path, encoding='utf-8', errors='replace') as fh:
        return fh.read()


def write(path, text):
    os.makedirs(os.path.dirname(path) or '.', exist_ok=True)
    with open(path, 'w', encoding='utf-8') as fh:
        fh.write(text)


def walk(out):
    """Every file under out, as relative paths with forward slashes."""
    found = []
    for base, dirs, files in os.walk(out):
        dirs[:] = [d for d in dirs if d not in NEVER_COPIED]
        for name in files:
            found.append(os.path.relpath(os.path.join(base, name), out).replace(os.sep, '/'))
    return sorted(found)


def under(path, prefixes):
    return any(path == p or (p.endswith('/') and path.startswith(p)) for p in prefixes)


def is_text(path):
    return path.endswith(TEXT)


def load_manifest(root, mode):
    path = os.path.join(root, 'modes', mode, 'manifest.json')
    if not os.path.isfile(path):
        raise ConstructionError(f"no manifest for mode '{mode}' (looked for {path})")
    manifest = json.loads(read(path))
    for key in ('mode', 'kit', 'required', 'remove', 'tooling', 'config', 'forbid_files'):
        if key not in manifest:
            raise ConstructionError(f"modes/{mode}/manifest.json has no '{key}'")
    return manifest


# ------------------------------------------------------------------ 1-2: stage and kit

def source_commit(root):
    try:
        done = subprocess.run(['git', '-C', root, 'rev-parse', 'HEAD'], capture_output=True, text=True)
        return done.stdout.strip() if done.returncode == 0 else None
    except OSError:
        return None


def source_dirty(root):
    """True when the source has uncommitted changes, so source_commit alone would not reproduce the tree."""
    try:
        done = subprocess.run(['git', '-C', root, 'status', '--porcelain'], capture_output=True, text=True)
    except OSError:
        return True
    return done.returncode != 0 or bool(done.stdout.strip())


def tracked_files(root):
    try:
        done = subprocess.run(['git', '-C', root, 'ls-files', '-z'], capture_output=True, text=True)
    except OSError:
        done = None
    if done is not None and done.returncode == 0 and done.stdout:
        return sorted(p for p in done.stdout.split('\0') if p)
    return walk(root)


def stage(root, out):
    if os.path.exists(out) and os.listdir(out):
        raise ConstructionError(f"{out} already has files: a construction never writes into an existing directory")
    os.makedirs(out, exist_ok=True)
    for rel in tracked_files(root):
        if rel in GENERATED or rel.split('/')[0] in NEVER_COPIED or not os.path.isfile(os.path.join(root, rel)):
            continue
        target = os.path.join(out, rel)
        os.makedirs(os.path.dirname(target), exist_ok=True)
        shutil.copy2(os.path.join(root, rel), target)


def apply_kit(out, kit):
    done = subprocess.run([sys.executable, os.path.join(out, 'scripts', 'apply_kit.py'), '--root', out,
                           '--kit', kit, '--build', 'kit', '-q'], capture_output=True, text=True)
    if done.returncode != 0:
        raise ConstructionError(f"apply_kit.py failed: {done.stderr.strip() or done.stdout.strip()}")


# ------------------------------------------------------------------ 3: delete what the kit leaves out

def exclude_list(text):
    """The entries of a Jekyll config's top-level exclude: list."""
    entries, inside = [], False
    for line in text.split('\n'):
        if re.match(r'^exclude:\s*$', line):
            inside = True
        elif inside and (m := re.match(r'^\s+-\s+["\']?([^"\']+?)["\']?\s*$', line)):
            entries.append(m.group(1))
        elif inside and line.strip() and not line.lstrip().startswith('#'):
            inside = False
    return entries


def delete_left_out(out):
    """Remove the paths apply_kit.py excludes beyond the site's own exclude list."""
    base = set(exclude_list(read(os.path.join(out, '_config.yml'))))
    left_out = [p for p in exclude_list(read(os.path.join(out, '_config.kit.yml'))) if p not in base]
    removed = []
    for entry in left_out:
        target = os.path.join(out, entry.rstrip('/'))
        if os.path.isdir(target):
            shutil.rmtree(target)
            removed.append(entry)
        elif os.path.isfile(target):
            os.remove(target)
            removed.append(entry)
    return removed


# ------------------------------------------------------------------ 4: overlay

def overlay(root, out, mode):
    base = os.path.join(root, 'modes', mode, 'overlay')
    placed = []
    if not os.path.isdir(base):
        return placed
    for rel in walk(base):
        target = os.path.join(out, rel)
        os.makedirs(os.path.dirname(target), exist_ok=True)
        shutil.copy2(os.path.join(base, rel), target)
        placed.append(rel)
    return placed


# ------------------------------------------------------------------ 5: config

def block_end(lines, start, indent):
    """Index after the block that starts at lines[start] (deeper-indented, blank or comment lines belong to it)."""
    i = start + 1
    while i < len(lines):
        line = lines[i]
        if line.strip() and not line.lstrip().startswith('#') and len(line) - len(line.lstrip()) <= indent:
            break
        i += 1
    return i


def find_key(lines, dotted):
    """Index of the line that defines a top-level key or a key one level inside a top-level block, else None."""
    parts = dotted.split('.')
    lo, hi, indent = 0, len(lines), 0
    for depth, key in enumerate(parts):
        want = re.compile(rf'^{" " * indent}{re.escape(key)}:(\s|$)')
        found = next((i for i in range(lo, hi) if want.match(lines[i])), None)
        if found is None:
            return None
        if depth < len(parts) - 1:
            lo, hi, indent = found + 1, block_end(lines, found, indent), indent + 2
        else:
            return found
    return None


def edit_config(text, rules):
    lines = text.split('\n')
    for dotted in rules.get('drop', []):
        i = find_key(lines, dotted)
        if i is not None:
            indent = len(lines[i]) - len(lines[i].lstrip())
            del lines[i:block_end(lines, i, indent)]
    for dotted, value in rules.get('set', {}).items():
        i = find_key(lines, dotted)
        if i is None:
            raise ConstructionError(f"_config.yml has no '{dotted}' to set")
        key = dotted.split('.')[-1]
        indent = len(lines[i]) - len(lines[i].lstrip())
        lines[i] = f'{" " * indent}{key}: {value}'
    additions = rules.get('exclude_add', [])
    if additions:
        i = next((n for n, line in enumerate(lines) if re.match(r'^exclude:\s*$', line)), None)
        if i is None:
            raise ConstructionError("_config.yml has no exclude: list")
        present = set(exclude_list('\n'.join(lines)))
        lines[i + 1:i + 1] = [f'  - "{p}"' for p in additions if p not in present]
    return '\n'.join(lines)


# ------------------------------------------------------------------ 6: prune

def expand(out, entries):
    """The files under a list of paths and directories."""
    return [f for f in walk(out) if under(f, entries)]


def references(path, text, target):
    """True when text needs the file target to work: a layout by name, an include by path, data by name, or a
    script or style by path."""
    if target.startswith('_layouts/'):
        name = re.escape(os.path.splitext(target[len('_layouts/'):])[0])
        return re.search(rf'^layout:\s*[\'"]?{name}[\'"]?\s*$', text, re.M) is not None
    if target.startswith('_includes/'):
        rel = re.escape(target[len('_includes/'):])
        return re.search(rf'\binclude\w*\s+[\'"]?{rel}[\'"]?(?=[\s%}}])', text) is not None
    if target.startswith('_data/'):
        stem = re.escape(target[len('_data/'):].split('/')[0].rsplit('.', 1)[0])
        return re.search(rf'site\.data\.{stem}\b', text) is not None
    if target.startswith('assets/') and target.endswith(('.js', '.mjs', '.css')):
        for spec in re.findall(r'''(?:from|import)\s*\(?\s*['"](\.{1,2}/[^'"]+)['"]''', text):
            if os.path.normpath(os.path.join(os.path.dirname(path), spec)).replace(os.sep, '/') == target:
                return True                  # a relative import
        return re.search(r'[\'"`][^\'"`\n]*' + re.escape(target) + r'[\'"`?#]', text) is not None   # loaded through a quoted path
    return False                      # a page that mentions a removed page links to it; that is the link check's concern


def chain(removed, path):
    """Why a file goes, followed back to the file that reaches a backend."""
    steps = []
    while path in removed and removed[path].startswith('depends on ') and len(steps) < 20:
        path = removed[path][len('depends on '):]
        steps.append(f"depends on {path}")
    return ', which '.join(steps + [removed.get(path, 'is removed')]) if steps else removed.get(path, 'is removed')


def prune(out, manifest, placed):
    """Remove the files the mode must not have, and then every file that depends on a removed one.
    Returns {path: reason}. Raises when a required or replacement file would have to go."""
    removed = {}
    for path in expand(out, manifest['remove']):
        removed[path] = 'removed by the manifest'
    texts = {p: read(os.path.join(out, p)) for p in walk(out) if is_text(p) and p not in GENERATED}
    queue = [p for p in texts if p not in removed and not under(p, manifest['tooling']) and BACKEND.search(texts[p])]
    for path in queue:
        removed.setdefault(path, 'reaches a backend')
    frontier = list(removed)
    while frontier:
        gone = frontier.pop()
        for path in list(texts):
            if path in removed or under(path, manifest['tooling']):
                continue
            if references(path, texts[path], gone):
                removed[path] = f'depends on {gone}'
                frontier.append(path)
    keep = set(manifest['required']) | set(placed)
    for path in sorted(keep & set(removed)):
        raise ConstructionError(f"{manifest['mode']} needs {path}, but it {chain(removed, path)}")
    for path in removed:
        target = os.path.join(out, path)
        if os.path.isfile(target):
            os.remove(target)
    return removed


# ------------------------------------------------------------------ 7: check

def check_tree(out, manifest):
    """The problems left in a constructed tree; an empty list means every check passed."""
    problems = []
    files = walk(out)
    for path in files:
        if is_text(path) and path not in GENERATED and not under(path, manifest['tooling']):
            text = read(os.path.join(out, path))
            if manifest.get('backend') == 'none' and (m := BACKEND.search(text)):
                problems.append(f"{path}: reaches a backend ({m.group(0)})")
            for label, pattern in SECRETS:
                if pattern.search(text):
                    problems.append(f"{path}: contains a {label}")
    for path in manifest['forbid_files']:
        if os.path.exists(os.path.join(out, path)):
            problems.append(f"{path}: must not be in the {manifest['mode']} mode")
    for path in manifest['required']:
        if not os.path.isfile(os.path.join(out, path)):
            problems.append(f"{path}: required but missing")
    layouts = {os.path.splitext(f[len('_layouts/'):])[0] for f in files if f.startswith('_layouts/')} | THEME_LAYOUTS
    for path in files:
        if path.endswith(('.md', '.html', '.markdown')) and not under(path, manifest['tooling']):
            head = read(os.path.join(out, path))[:2000]
            if m := re.match(r'^---\n(.*?)\n---', head, re.S):
                if (lay := re.search(r'^layout:\s*[\'"]?([\w.-]+)', m.group(1), re.M)) and lay.group(1) not in layouts | {'none'}:
                    problems.append(f"{path}: layout '{lay.group(1)}' does not exist")
    return problems


# ------------------------------------------------------------------ 8: build and scan the site

def build_site(out):
    """Build with Jekyll and scan the published files. Returns the problems found."""
    steps = [[sys.executable, 'scripts/generate_sass_imports.py'],            # what the Makefile runs before Jekyll
             ['bundle', 'exec', 'jekyll', 'build', '--config', '_config.yml,_config.kit.yml']]
    for step in steps:
        try:
            done = subprocess.run(step, cwd=out, capture_output=True, text=True)
        except OSError as error:
            return [f"could not run {' '.join(step[:3])}: {error}"]
        if done.returncode != 0:
            lines = [l for l in re.sub(r'\x1b\[[0-9;]*m', '', done.stderr + done.stdout).split('\n') if l.strip() and not l.lstrip().startswith('from ')]
            return [f"{' '.join(step[:3])} failed: " + ' | '.join(lines[:3])[:400]]
    problems, site = [], os.path.join(out, '_site')
    for path in walk(site):
        if path.endswith(('.html', '.js', '.css', '.json', '.xml')):
            if m := SITE_BACKEND.search(read(os.path.join(site, path))):
                problems.append(f"_site/{path}: reaches a backend ({m.group(0)})")
    return problems


def clean_generated(out, before):
    """Remove the generated kit files and whatever the build created, so the tree is source only."""
    for rel in GENERATED + ['_site', '.jekyll-cache']:
        target = os.path.join(out, rel)
        if os.path.isdir(target):
            shutil.rmtree(target)
        elif os.path.isfile(target):
            os.remove(target)
    for rel in set(walk(out)) - before:
        os.remove(os.path.join(out, rel))
    remove_empty_directories(out)


def remove_empty_directories(out):
    for base, dirs, files in os.walk(out, topdown=False):
        if base != out and not os.listdir(base):
            os.rmdir(base)


# ------------------------------------------------------------------ the whole construction

def construct(root, mode, out, build=False):
    """Construct mode into out. Returns (report, problems); raises ConstructionError."""
    manifest = load_manifest(root, mode)
    stage(root, out)
    apply_kit(out, manifest['kit'])
    left_out = delete_left_out(out)
    placed = overlay(root, out, mode)
    config = os.path.join(out, '_config.yml')
    write(config, edit_config(read(config), manifest['config']))
    removed = prune(out, manifest, placed)
    apply_kit(out, manifest['kit'])             # the kit files follow the edited config
    problems = check_tree(out, manifest)
    before = set(walk(out))
    if build and not problems:
        problems += build_site(out)
    clean_generated(out, before - set(GENERATED))
    write(os.path.join(out, 'CONSTRUCTION.json'), json.dumps({
        'mode': mode, 'kit': manifest['kit'], 'construction_version': VERSION,
        'source_commit': source_commit(root), 'source_dirty': source_dirty(root)}, indent=2) + '\n')
    report = {'mode': mode, 'left_out_by_kit': left_out, 'replaced': placed, 'removed': removed, 'problems': problems}
    return report, problems


def main(argv=None):
    ap = argparse.ArgumentParser(description=__doc__.split('\n')[0])
    ap.add_argument('--mode', required=True, help='website | business | education')
    ap.add_argument('--out', required=True, help='a new directory for the constructed tree')
    ap.add_argument('--build', action='store_true', help='also build with Jekyll and scan the published site')
    ap.add_argument('--report', help='write the full report (every removed file and why) to this JSON file')
    ap.add_argument('--root', default=ROOT, help='the Pages repository to construct from')
    args = ap.parse_args(argv)
    try:
        report, problems = construct(args.root, args.mode, args.out, args.build)
    except ConstructionError as error:
        print(f"cannot construct: {error}", file=sys.stderr)
        return 2
    if args.report:
        write(args.report, json.dumps(report, indent=2) + '\n')
    print(f"{args.mode}: left out by the kit {len(report['left_out_by_kit'])}, replaced {len(report['replaced'])}, "
          f"removed {len(report['removed'])} -> {args.out}")
    for problem in problems:
        print(f"  FAIL {problem}")
    print('all checks passed' if not problems else f"{len(problems)} check(s) failed")
    return 1 if problems else 0


if __name__ == '__main__':
    sys.exit(main())
