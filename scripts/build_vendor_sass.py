#!/usr/bin/env python3
"""Rebuild the third-party Sass partials (_sass/vendor/*) and their entry points (assets/css/vendor/*).

Every page gets its styles from OCS Sass. The libraries some pages need (Bootstrap, Tailwind utilities, Font Awesome,
CodeMirror, DataTables, ...) used to be linked from CDNs; they are compiled from these partials now.

  npm install --ignore-scripts --prefix /tmp/vendor tailwindcss3@npm:tailwindcss@3.4.17 bootstrap@5.3.2 @fortawesome/fontawesome-free@6.5.2 \\
      bootstrap-icons@1.11.3 codemirror@5.65.16 datatables.net-dt@1.13.6 datatables.net-bs5@1.13.6 toastify-js@1.12.0 \\
      apexcharts@3.45.1 fullcalendar@5.11.0 @fontsource/<each family below>
  python3 scripts/build_vendor_sass.py /tmp/vendor/node_modules

Run it from the repository root. Review the diff: the partials are committed, so a build never needs npm.
"""
import os, re, shutil, subprocess, sys, json
sys.path.insert(0, os.path.dirname(__file__))
from vendor_css_to_scss import convert

NM = sys.argv[1]
ROOT = subprocess.check_output(['git', 'rev-parse', '--show-toplevel'], text=True).strip()
SASS = f'{ROOT}/_sass/vendor'; ENTRY = f'{ROOT}/assets/css/vendor'; ASSETS = f'{ROOT}/assets/vendor'
for d in (SASS, ENTRY, ASSETS): os.makedirs(d, exist_ok=True)

def version(pkg):
    return json.load(open(f'{NM}/{pkg}/package.json'))['version']

def partial(name, srcs, pkg, url_prefix=None):
    text = ''
    for s in srcs:
        text += convert(open(f'{NM}/{s}', encoding='utf-8').read(), url_prefix)
    head = f'// {pkg}@{version(pkg)} ({", ".join(srcs)}), converted by scripts/vendor_css_to_scss.py\n'
    open(f'{SASS}/_{name}.scss', 'w', encoding='utf-8').write(head + text)
    open(f'{ENTRY}/{name}.scss', 'w').write(f'---\n---\n@import "vendor/{name}";\n')
    print(name, len(text))

def copy(src_dir, dest_sub, exts):
    dest = f'{ASSETS}/{dest_sub}'; os.makedirs(dest, exist_ok=True)
    for f in os.listdir(f'{NM}/{src_dir}'):
        if f.endswith(exts): shutil.copy(f'{NM}/{src_dir}/{f}', dest)

partial('bootstrap', ['bootstrap/dist/css/bootstrap.css'], 'bootstrap')
partial('datatables', ['datatables.net-dt/css/jquery.dataTables.css'], 'datatables.net-dt', '../../vendor/datatables/')
copy('datatables.net-dt/images', 'datatables', ('.png',))
partial('datatables-bootstrap5', ['datatables.net-bs5/css/dataTables.bootstrap5.css'], 'datatables.net-bs5')
partial('codemirror', ['codemirror/lib/codemirror.css', 'codemirror/theme/darcula.css'], 'codemirror')
partial('toastify', ['toastify-js/src/toastify.css'], 'toastify-js')
partial('apexcharts', ['apexcharts/dist/apexcharts.css'], 'apexcharts')
partial('fullcalendar', ['fullcalendar/main.css'], 'fullcalendar')
partial('fontawesome', ['@fortawesome/fontawesome-free/css/all.css'], '@fortawesome/fontawesome-free', '../../vendor/fontawesome/')
copy('@fortawesome/fontawesome-free/webfonts', 'fontawesome', ('.woff2',))
partial('bootstrap-icons', ['bootstrap-icons/font/bootstrap-icons.css'], 'bootstrap-icons', '../../vendor/bootstrap-icons/')
copy('bootstrap-icons/font/fonts', 'bootstrap-icons', ('.woff2',))

# Tailwind utilities for this site's classes
out = f'/tmp/tailwind-site.css'
open('/tmp/tw.in.css', 'w').write('@tailwind base;\n@tailwind components;\n@tailwind utilities;\n')
TW = 'tailwindcss3' if os.path.isdir(f'{NM}/tailwindcss3') else 'tailwindcss'   # npm install tailwindcss3@npm:tailwindcss@3.4.17
subprocess.check_call(['node', f'{NM}/{TW}/lib/cli.js', '-c', f'{ROOT}/scripts/vendor/tailwind.config.js', '-i', '/tmp/tw.in.css', '-o', out], cwd=ROOT)
text = convert(open(out).read())
open(f'{SASS}/_tailwind.scss', 'w').write(f'// tailwindcss@{version(TW)}: the utilities this site uses (scripts/vendor/tailwind.config.js), converted by scripts/vendor_css_to_scss.py\n' + text)
open(f'{ENTRY}/tailwind.scss', 'w').write('---\n---\n@import "vendor/tailwind";\n')

# Fonts (Latin subset, the weights the pages ask for)
FONTS = {
  'inter': ('Inter', [300, 400, 500, 600, 700], []), 'roboto': ('Roboto', [400, 500, 700], []),
  'open-sans': ('Open Sans', [400, 600], []), 'lato': ('Lato', [400, 700], []),
  'montserrat': ('Montserrat', [400, 600], []), 'noto-sans': ('Noto Sans', [400, 700], []),
  'merriweather': ('Merriweather', [400, 700], []), 'source-code-pro': ('Source Code Pro', [400, 700], []),
  'orbitron': ('Orbitron', [400, 700, 900], []), 'rajdhani': ('Rajdhani', [300, 400, 600, 700], []),
  'press-start-2p': ('Press Start 2P', [400], []), 'poppins': ('Poppins', [300, 400, 500, 600, 700], []),
  'crimson-text': ('Crimson Text', [400, 600], [400]), 'libre-baskerville': ('Libre Baskerville', [400, 700], [400]),
  'share-tech-mono': ('Share Tech Mono', [400], []), 'cinzel-decorative': ('Cinzel Decorative', [700, 900], []),
  'uncial-antiqua': ('Uncial Antiqua', [400], []),
}
os.makedirs(f'{ASSETS}/fonts', exist_ok=True)
rules = ['// Self-hosted web fonts (Latin subset) from @fontsource, replacing the Google Fonts links.\n']
for slug, (family, weights, italics) in FONTS.items():
    for style, ws in (('normal', weights), ('italic', italics)):
        for w in ws:
            f = f'{slug}-latin-{w}-{style}.woff2'
            src = f'{NM}/@fontsource/{slug}/files/{f}'
            if not os.path.exists(src): print('missing', f); continue
            shutil.copy(src, f'{ASSETS}/fonts/{f}')
            rules.append(f'@font-face {{ font-family: "{family}"; font-style: {style}; font-weight: {w}; font-display: swap; src: url("../../vendor/fonts/{f}") format("woff2"); }}\n')
open(f'{SASS}/_fonts.scss', 'w').write(''.join(rules))
open(f'{ENTRY}/fonts.scss', 'w').write('---\n---\n@import "vendor/fonts";\n')
print('fonts', len(rules) - 1)
