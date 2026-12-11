#!/usr/bin/env python3
"""Turn a third-party stylesheet into an OCS Sass partial that Ruby Sass 3.7 (jekyll-sass-converter 1.5) can compile.

Third-party CSS is written for browsers, not for Sass 3.7: `rgb(0 0 0 / .5)`, `url(data:...)` in custom properties
and other modern syntax would fail or be rewritten. This keeps every selector, at-rule and block as it is and writes
each declaration value through Sass interpolation, so the compiled CSS equals the source.

  vendor_css_to_scss.py SRC.css DEST/_name.scss [--url-prefix PREFIX] [--header "text"]

--url-prefix rewrites relative url() targets (fonts, images) so the file works from assets/css/vendor/.
"""
import re, sys, os

def esc(v):
    return v.replace('\\', '\\\\').replace('"', '\\"').replace('#{', '\\#{')

def convert(css, url_prefix=None):
    css = re.sub(r'/\*.*?\*/', '', css, flags=re.S)
    out = []; i = 0; n = len(css); stmt = ''
    stack = []  # 'rule' | 'at'
    def flush_decl(s, final):
        s = s.strip()
        if not s: return
        if ':' not in s:
            out.append(s + ';'); return
        name, val = s.split(':', 1)
        name = name.strip(); val = val.strip()
        imp = ''
        m = re.search(r'\s*!important\s*$', val)
        if m: imp = ' !important'; val = val[:m.start()]
        if url_prefix is not None:
            val = re.sub(r'url\((["\']?)(?!data:|https?:|/|#)([^)"\']+)\1\)', lambda m: 'url(%s%s%s)' % (m.group(1), url_prefix + os.path.basename(m.group(2).split('?')[0].split('#')[0]) + (('?' + m.group(2).split('?')[1]) if '?' in m.group(2) else '') + (('#' + m.group(2).split('#')[1]) if '#' in m.group(2) and '?' not in m.group(2) else ''), m.group(1)), val)
        out.append('%s: #{"%s"}%s;' % (name, esc(val), imp))
    q = None; depth = 0
    while i < n:
        ch = css[i]
        if q:
            stmt += ch
            if ch == '\\': stmt += css[i + 1]; i += 1
            elif ch == q: q = None
            i += 1; continue
        if ch in '"\'':
            q = ch; stmt += ch; i += 1; continue
        if ch == '(':
            depth += 1
        elif ch == ')':
            depth -= 1
        if ch == '{' and depth == 0:
            prelude = stmt.strip(); stmt = ''
            kind = 'at' if prelude.startswith('@') else 'rule'
            if prelude.startswith('@font-face') or prelude.startswith('@page'): kind = 'rule'
            out.append(prelude + ' {'); stack.append(kind)
        elif ch == '}' and depth == 0:
            flush_decl(stmt, True); stmt = ''
            out.append('}'); stack.pop() if stack else None
        elif ch == ';' and depth == 0:
            s = stmt.strip(); stmt = ''
            if s.startswith('@'): out.append(s + ';')
            else: flush_decl(s, False)
        else:
            stmt += ch
        i += 1
    return '\n'.join(out) + '\n'

if __name__ == '__main__':
    a = sys.argv[1:]
    src, dest = a[0], a[1]
    prefix = a[a.index('--url-prefix') + 1] if '--url-prefix' in a else None
    header = a[a.index('--header') + 1] if '--header' in a else ''
    scss = convert(open(src, encoding='utf-8').read(), prefix)
    os.makedirs(os.path.dirname(dest), exist_ok=True)
    open(dest, 'w', encoding='utf-8').write(('// ' + header.replace('\n', '\n// ') + '\n' if header else '') + scss)
    print(dest, len(scss))
