#!/usr/bin/env python3
"""Fail when a page gets its look from anything other than OCS Sass.

Rules (each hit prints file:line):
  inline-style    a style="..." attribute in a page, layout, include or script template
  style-block     a <style> element
  external-css    a stylesheet linked or @imported from another host
  css-file        a hand-written .css file
  js-style        a script that writes inline style text (cssText, setAttribute('style'))
  literal-color   a hex, rgb() or named color in _sass/open-coding/components; use the preference tokens (--pref-*, --panel, --ui-border,
                  --text-muted) or the palette (--green, --red, ...). Neutral rgba(0, 0, 0, a) shadows and scrims are allowed.
  js-look         a script that gives an element a fixed look (el.style.color = '#fff'); make a class and classList.add it.
                  Runtime state (display, position, size, opacity, transform, transition, animation, z-index) may still be set.
Usage: ocs_sass_only.py [--summary] [--rule NAME]
"""
import re, subprocess, sys, collections

ROOT = subprocess.check_output(['git', 'rev-parse', '--show-toplevel'], text=True).strip()
files = subprocess.check_output(['git', 'ls-files'], cwd=ROOT, text=True).splitlines()

# Lesson notebooks and docs teach HTML/CSS as content; fenced examples are not page styling.
SKIP_PREFIX = ('_notebooks/', '_sass/open-coding/README.md', 'scripts/', 'node_modules/', '.github/', 'lessons/MANIFEST.md', 'assets/js/vendor/')
rules = {
    'inline-style': re.compile(r'''\sstyle=\\?["'`]'''),
    'style-handler': re.compile(r'''\son(?:mouse\w+|focus|blur|click|change|input)\s*=\s*["'][^"']*\bthis\.style\.'''),
    'style-block': re.compile(r'<style[\s>]', re.I),
    'external-css': re.compile(r'''(<script[^>]+src=["'][^"']*(cdn\.tailwindcss\.com|@tailwindcss/browser|kit\.fontawesome\.com)|<link[^>]+rel=["']stylesheet["'][^>]*https?://|<link[^>]+https?://[^>]+rel=["']stylesheet["']|@import\s+url\(\s*["']?https?://|<link[^>]+fonts\.googleapis)''', re.I),
    'js-style': re.compile(r'''(\.style\.cssText|setAttribute\(\s*['"]style['"]|\.style\s*=\s*['"`]|createElement\(\s*['"]style['"]\s*\)|\.insertRule\()'''),
    'js-look': re.compile(r'''\.style\.(?!(?:display|visibility|opacity|transform|transition|left|top|right|bottom|width|height|minWidth|minHeight|maxWidth|maxHeight|zIndex|filter|backgroundPosition|clip\w*|animation\w*|setProperty|removeProperty)\b)\w+\s*=\s*(?:'[^']+'|"[^"]+"|`[^`$]+`)\s*;?\s*(?://.*)?$'''),
}
only = sys.argv[sys.argv.index('--rule') + 1] if '--rule' in sys.argv else None
hits = collections.defaultdict(list)
for f in files:
    if f.startswith(SKIP_PREFIX):
        continue
    if f.endswith('.css'):
        hits['css-file'].append((f, 0, ''))
        continue
    if f.endswith('.scss') and f.startswith('_sass/open-coding/components/'):
        for n, line in enumerate(open(f'{ROOT}/{f}', encoding='utf-8', errors='ignore').read().splitlines(), 1):
            code = re.sub(r'(var|url)\((?:[^()]|\([^()]*\))*\)', '', line.split('//')[0])
            code = re.sub(r'rgba\(\s*0\s*,\s*0\s*,\s*0\s*,[^)]*\)', '', code)
            if re.search(r'''(#[0-9a-fA-F]{3,8}\b|\brgba?\(|\bhsla?\(|:\s*(white|black|red|green|blue|yellow|orange|purple|gray|grey)\b)''', code):
                hits['literal-color'].append((f, n, line.strip()[:110]))
    if f.endswith('.scss') and not f.startswith('_sass/vendor/'):
        for n, line in enumerate(open(f'{ROOT}/{f}', encoding='utf-8', errors='ignore').read().splitlines(), 1):
            if re.search(r'''(@import\s+url\(|url\([^)]*\.(woff2?|ttf|otf)\b)''', line):
                hits['external-css'].append((f, n, line.strip()[:110]))
        continue
    if not f.endswith(('.html', '.md', '.js', '.liquid')):
        continue
    try:
        text = open(f'{ROOT}/{f}', encoding='utf-8').read()
    except Exception:
        continue
    fenced = False
    for n, line in enumerate(text.splitlines(), 1):
        if f.endswith('.md') and line.lstrip().startswith(('```', '~~~')):
            fenced = not fenced
            continue
        if fenced:
            continue
        for name, rx in rules.items():
            if f.endswith('.js') and name in ('style-block',) and False:
                continue
            if rx.search(line):
                hits[name].append((f, n, line.strip()[:110]))
total = 0
for name, items in sorted(hits.items()):
    if only and name != only:
        continue
    per = collections.Counter(f for f, _, _ in items)
    print(f'{name}: {len(items)} in {len(per)} files')
    if '--summary' not in sys.argv:
        for f, n, t in items:
            print(f'  {f}:{n}  {t}')
    total += len(items)
print('OK' if not total else f'{total} problem(s)')
sys.exit(1 if total else 0)
