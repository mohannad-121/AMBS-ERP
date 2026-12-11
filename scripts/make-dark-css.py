"""Build public/assets/dark.css from public/assets/app.css.

Dark mode is the same stylesheet with every colour re-mapped by its role:
  backgrounds  light -> dark surfaces (lighter-than-white states become lighter-than-surface), tints stay tinted
  text         dark -> light, coloured text is lifted so it reads on dark
  borders      light -> dark lines
Every rule that sets a colour is repeated under html[data-theme=dark] in the same order (also the var() ones, so the
cascade between rules stays exactly as in light mode). The shared colour variables and a few page-level touches are
hand-tuned in HAND below. Run after changing app.css:  python scripts/make-dark-css.py
"""
import colorsys, re, pathlib

ROOT = pathlib.Path(__file__).resolve().parent.parent
SRC = ROOT / 'public/assets/app.css'
OUT = ROOT / 'public/assets/dark.css'
P = 'html[data-theme=dark]'

BG_PROPS = {'background', 'background-color', 'background-image', 'box-shadow'}
TEXT_PROPS = {'color', 'fill', 'stroke', 'caret-color', 'text-decoration', 'text-decoration-color', '-webkit-text-fill-color'}
BORDER_PROPS = {'border', 'border-color', 'border-top', 'border-right', 'border-bottom', 'border-left', 'border-top-color',
                'border-right-color', 'border-bottom-color', 'border-left-color', 'outline', 'outline-color',
                'border-block', 'border-inline', 'border-block-end', 'border-block-start', 'border-inline-start', 'border-inline-end',
                'column-rule'}

# not colours, but a repeated shorthand (background:/border:) resets them, so they are repeated too, unchanged
KEEP_PROPS = {'background-repeat', 'background-position', 'background-position-x', 'background-position-y', 'background-size',
              'background-clip', 'background-origin', 'background-attachment', 'background-blend-mode',
              'border-width', 'border-style', 'border-top-width', 'border-right-width', 'border-bottom-width', 'border-left-width',
              'border-top-style', 'border-right-style', 'border-bottom-style', 'border-left-style',
              'outline-width', 'outline-style', 'outline-offset', 'text-decoration-line', 'text-decoration-style',
              'text-decoration-thickness', 'text-underline-offset'}

COLOR = re.compile(r'#[0-9a-fA-F]{8}\b|#[0-9a-fA-F]{6}\b|#[0-9a-fA-F]{3,4}\b|rgba?\([^)]*\)|\b(?:white|black)\b')


def parse(c):
    if c in ('white',): return (255, 255, 255, 1.0)
    if c in ('black',): return (0, 0, 0, 1.0)
    if c.startswith('#'):
        h = c[1:]
        if len(h) in (3, 4): h = ''.join(ch * 2 for ch in h)
        a = int(h[6:8], 16) / 255 if len(h) == 8 else 1.0
        return (int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16), a)
    nums = re.findall(r'[\d.]+%?', c)
    if len(nums) < 3: return None
    def ch(v): return float(v[:-1]) * 2.55 if v.endswith('%') else float(v)
    a = nums[3] if len(nums) > 3 else '1'
    a = float(a[:-1]) / 100 if a.endswith('%') else float(a)
    return (ch(nums[0]), ch(nums[1]), ch(nums[2]), a)


def fmt(r, g, b, a):
    r, g, b = (max(0, min(255, round(x))) for x in (r, g, b))
    if a >= 0.999: return '#%02x%02x%02x' % (r, g, b)
    return 'rgba(%d,%d,%d,%s)' % (r, g, b, ('%.3f' % a).rstrip('0').rstrip('.'))


def hls(r, g, b): return colorsys.rgb_to_hls(r / 255, g / 255, b / 255)


def out(h, l, s, a):
    r, g, b = colorsys.hls_to_rgb(h, l, s)
    return fmt(r * 255, g * 255, b * 255, a)


NH = 220 / 360  # neutral dark surfaces lean slightly cool


def neutral(r, g, b):
    h, l, s = hls(r, g, b)
    chroma = (max(r, g, b) - min(r, g, b)) / 255
    return chroma < 0.06 or (s < 0.3 and chroma < 0.16)


def map_bg(r, g, b, a):
    h, l, s = hls(r, g, b)
    if a < 0.999 and not (neutral(r, g, b) and l > 0.5): return None   # shadows, overlays, translucent tints work as they are
    if neutral(r, g, b):
        if l >= 0.55: return out(NH, 0.115 + (1 - l) * 0.6, 0.13, a)
        return None
    if l >= 0.85: return out(h, 0.17, min(s, 0.4), a)
    if l >= 0.6: return None if s > 0.7 else out(h, 0.24, min(s, 0.45), a)
    return None


def map_text(r, g, b, a):
    h, l, s = hls(r, g, b)
    if neutral(r, g, b):
        if l < 0.62: return out(NH, 0.92 - l * 0.5, 0.12, a)
        return None
    if l < 0.6: return out(h, 0.68 + l * 0.1, min(s, 0.8), a)
    return None


def map_border(r, g, b, a):
    h, l, s = hls(r, g, b)
    if neutral(r, g, b):
        if a < 0.999: return fmt(255, 255, 255, a) if l < 0.5 else None   # faint white lines already suit dark
        if l >= 0.5: return out(NH, 0.2 + (1 - l) * 0.55, 0.12, a)
        return None
    if l >= 0.7: return out(h, 0.3, min(s, 0.45), a)
    return None


def remap(value, fn):
    def sub(m):
        c = parse(m.group(0))
        if not c: return m.group(0)
        new = fn(*c)
        return new or m.group(0)
    # leave url(...) alone (inline SVG data can contain colours of an icon)
    parts = re.split(r'(url\((?:[^()"\']|"[^"]*"|\'[^\']*\')*\))', value)
    return ''.join(p if p.startswith('url(') else COLOR.sub(sub, p) for p in parts)


def strip_comments(css): return re.sub(r'/\*.*?\*/', '', css, flags=re.S)


def blocks(css):
    """Yield (prelude, body) for top-level blocks."""
    i, n = 0, len(css)
    while i < n:
        j = css.find('{', i)
        if j < 0: break
        prelude = css[i:j].strip()
        depth, k = 1, j + 1
        while k < n and depth:
            if css[k] == '{': depth += 1
            elif css[k] == '}': depth -= 1
            k += 1
        yield prelude, css[j + 1:k - 1]
        i = k


def split_top(s, sep):
    parts, depth, cur, q = [], 0, '', None
    for ch in s:
        if q:
            cur += ch
            if ch == q: q = None
            continue
        if ch in '"\'': q = ch
        elif ch in '([': depth += 1
        elif ch in ')]': depth -= 1
        if ch == sep and depth == 0:
            parts.append(cur); cur = ''
        else:
            cur += ch
    parts.append(cur)
    return parts


def prefix(selectors):
    res = []
    for s in split_top(selectors, ','):
        s = s.strip()
        if not s: continue
        if s.startswith(':root'): res.append(P + s[5:])
        elif re.match(r'html(?![\w-])', s): res.append(P + s[4:])
        else: res.append(P + ' ' + s)
    return ','.join(res)


VAR_BG = re.compile(r'(soft|bg|paper|card|hover|head|line|border|bd)$')
VAR_TEXT = re.compile(r'(text|text-2|ink|ink-2|muted|muted-2|^--k)$')


def rule(prelude, body):
    root = prelude.strip() == ':root'
    decls, bright_bg = [], False
    items = [d for d in split_top(body, ';') if ':' in d]
    for d in items:
        prop, val = d.split(':', 1)
        if prop.strip().lower() in ('background', 'background-color'):
            for m in COLOR.finditer(val):
                c = parse(m.group(0))
                if c and c[3] > .9 and map_bg(*c) is None and hls(*c[:3])[1] > 0.5: bright_bg = True
    for d in items:
        prop, val = d.split(':', 1)
        p = prop.strip().lower()
        val = val.strip()
        if p.startswith('--'):
            if root or not COLOR.search(val): continue
            if VAR_BG.search(p): new = remap(val, map_border if re.search('line|border|bd', p) else map_bg)
            elif VAR_TEXT.search(p): new = remap(val, map_text)
            else: continue
            if new != val: decls.append(f'{prop.strip()}:{new}')
            continue
        if p in BG_PROPS:
            new = remap(val, map_bg) if p != 'box-shadow' else remap(val, lambda r, g, b, a: map_bg(r, g, b, a) if a > .9 else None)
        elif p in TEXT_PROPS: new = val if bright_bg else remap(val, map_text)
        elif p in BORDER_PROPS: new = remap(val, map_border)
        elif p in KEEP_PROPS: new = val
        else: continue
        decls.append(f'{p}:{new}')
    if not decls: return ''
    return prefix(prelude) + '{' + ';'.join(decls) + '}\n'


def walk(css):
    res = ''
    for prelude, body in blocks(css):
        low = prelude.lower()
        if low.startswith('@media'):
            if 'print' in low and 'screen' not in low: continue
            inner = walk(body)
            if inner: res += prelude + '{\n' + inner + '}\n'
        elif low.startswith('@supports'):
            inner = walk(body)
            if inner: res += prelude + '{\n' + inner + '}\n'
        elif low.startswith('@'):
            continue
        else:
            res += rule(prelude, body)
    return res


HAND = f"""
/* ---- hand-tuned: app launcher tiles sit a little lighter than the dotted page ---- */
{P} .o-home{{background:radial-gradient(circle,#30343c 1px,transparent 1.3px) 0 0/22px 22px,#17191d}}
{P} .o-apps .o-app .o-app-ic,{P} .m-tile span:has(.app-art){{background:#272a31!important;border-color:#353a43}}
{P} .o-apps .o-app:hover .o-app-ic{{border-color:#4a505b}}
{P} .o-app.on .o-app-name{{color:#f08b8b}}
{P} #view .db-kpi .db-kpi-ic.db-art,{P} #view .db-todo-ic{{background:#272a31!important;border-color:#353a43}}
{P} #view .db-qa-ic{{background:#ffffff!important}}
{P} .btn-primary .btn-art,{P} .btn-danger .btn-art{{background:#ffffff}}
@media(max-width:780px){{{P} #topbar .m-icon .app-art,{P} #topbar .o-nav-right>.o-bell .app-art,{P} #topbar .o-nav-right>.theme-btn .app-art{{background:#ffffff}}
{P} #topbar .o-nav-right>.o-bell .o-bell-n{{background:#9b1c1c;color:#fff}}
}}
{P} .mv-what .app-art{{background:#272a31!important;border-color:#353a43}}
{P} #view .mv-act .mv-act-ic.art,{P} #view .mv-act.mv-act-new .mv-act-ic.art,{P} .modal .mv-act .mv-act-ic.art,{P} #view .dl-step .dl-step-no:has(.app-art),{P} #view .dl-step.on .dl-step-no:has(.app-art){{background:#272a31!important;border-color:#353a43}}
{P} #view .db-qa.main .db-qa-ic{{background:#fdf1f1!important}}
{P} #view .view-head .vh-ic.vh-art,{P} #view .o-cp .vh-ic.vh-art.vh-sm{{background:#272a31!important;border-color:#353a43}}

/* ---- hand-tuned: shared colours, page, native controls, maps ---- */
{P}{{color-scheme:dark;
  --o-accent:#b83232;--o-accent-d:#962525;--o-accent-soft:rgba(230,90,90,.14);--o-link:#f08b8b;--o-link-h:#ffb3b3;
  --o-text:#e4e8ee;--o-text-2:#b9c1cc;--o-muted:#9aa4b1;--o-border:#2d333d;--o-border-2:#252a33;
  --o-bg:#15181d;--o-hover:#232831;--o-head:#1a1e24;
  --red:#c23a3a;--red-d:#b83232;--red-l:#e26a6a;--red-soft:rgba(230,90,90,.14);
  --yellow:#4a515c;--yellow-d:#5d6571;--yellow-soft:#1d2128;
  --ink:#e4e8ee;--ink-2:#c4cbd5;--graphite:#0e1115;--graphite-2:#15191f;--graphite-3:#1f252e;
  --paper:#121519;--card:#1a1d23;--line:#2d333d;--line-2:#252a33;--muted:#9aa4b1;--muted-2:#7e8896;
  --ok:#53c283;--ok-bg:rgba(83,194,131,.13);--ok-bd:rgba(83,194,131,.34);
  --warn:#e3aa4f;--warn-bg:rgba(227,170,79,.13);--warn-bd:rgba(227,170,79,.34);
  --bad:#f0705f;--bad-bg:rgba(240,112,95,.13);--bad-bd:rgba(240,112,95,.34);
  --info:#45c3c9;--info-bg:rgba(69,195,201,.12);--info-bd:rgba(69,195,201,.32);
  --ring:0 0 0 3px rgba(240,139,139,.28);
  --sh-xs:none;--sh-sm:0 1px 2px rgba(0,0,0,.45);--sh-md:0 4px 14px rgba(0,0,0,.5);--sh-lg:0 14px 40px rgba(0,0,0,.65);
  --viz-1:#d95c5c;--viz-2:#5f6874;--viz-3:#e59a9a;--viz-4:#9aa3ae;--viz-ok:#5fbf7e;--viz-bad:#f0705f;--viz-neutral:#3f4651;--viz-grid:#252a33}}
{P} body{{background:#121519!important;color:var(--o-text)}}
{P} ::selection{{background:rgba(240,139,139,.3)}}
{P} ::placeholder{{color:#6f7987}}
{P} *{{scrollbar-color:#3a414c transparent}}
{P} ::-webkit-scrollbar-thumb{{background:#3a414c;border-radius:8px}}
{P} ::-webkit-scrollbar-track{{background:transparent}}
/* maps: dark tiles, markers and photos untouched */
{P} .leaflet-tile-pane{{filter:invert(1) hue-rotate(180deg) saturate(.3) brightness(.82) contrast(1.08)}}
{P} .leaflet-container{{background:#1a1d23}}
{P} .leaflet-bar a,{P} .leaflet-bar a:hover{{background:#1f242c;color:#e4e8ee;border-bottom-color:#2d333d}}
{P} .leaflet-bar{{border-color:#2d333d!important}}
{P} .leaflet-control-attribution{{background:rgba(26,29,35,.8)!important;color:#9aa4b1}}
{P} .leaflet-control-attribution a{{color:#c4cbd5}}
{P} .leaflet-popup-content-wrapper,{P} .leaflet-popup-tip{{background:#1f242c;color:#e4e8ee}}
/* inline colours written by a few tools */
{P} [style*="background:#f7f8fa"],{P} [style*="background:#fbfcfd"]{{background:#1d2128!important}}
{P} [style*="background:#eef1f4"]{{background:#1d2128!important;border-color:#4a515c!important}}
{P} [style*="color:#667"],{P} [style*="color:#374151"]{{color:#a9b2be!important}}
{P} [style*="border-top:1px solid #ddd"]{{border-top-color:#2d333d!important}}
/* form labels: neutral grey, red only while typing */
{P} body:not(.fl-wave) .fl-text{{color:#9aa4b1}}
{P} body:not(.fl-wave) .fl-box:focus-within>.fl-text,{P} body:not(.fl-wave) .fl-box.fl-fixed:focus-within>.fl-text,
{P} body.fl-wave .fl-box:focus-within>.fl-text span{{color:#f08b8b}}
{P} input[type=file]::file-selector-button{{background:#262b34;color:#e4e8ee;border:1px solid #3a414c;border-radius:4px}}
{P} input[type=file]::file-selector-button:hover{{background:#2f3540}}
/* the theme switch itself */
.theme-btn{{display:inline-grid;place-items:center;width:30px;height:30px;border:0;border-radius:50%;background:none;color:var(--o-text-2);cursor:pointer;transition:background .15s,color .15s}}
.theme-btn:hover{{background:var(--o-hover);color:var(--o-text)}}
.theme-btn svg{{width:17px;height:17px;transition:transform .35s cubic-bezier(.34,1.56,.64,1)}}
.theme-btn:active svg{{transform:rotate(-25deg) scale(.9)}}
/* one soft cross-fade when switching (not on page load) */
html.theme-fade,html.theme-fade *,html.theme-fade *::before,html.theme-fade *::after{{transition:background-color .25s ease,border-color .25s ease,color .2s ease,fill .2s ease!important}}
/* dashboard hero and week chart keep their brand colours in dark */
{P} #view .db-hero{{background:linear-gradient(120deg,#6f1414 0%,#8f1c1c 55%,#a32a24 100%)!important;color:#fff}}
{P} #view .db-qa.main{{background:#fff!important;border-color:#fff!important;color:#8f1a1a!important}}
{P} #view .db-qa.main:hover{{background:#fdf1f1!important}}
{P} #view .db-bar i{{background:#a65252!important}}
{P} #view .db-bar:hover i{{background:#a04a4a!important}}
{P} #view .db-bar.today i{{background:#e06666!important}}
{P} #view .db-bar i.zero{{background:#2d333d!important}}
{P} #view .view-head .vh-ic,{P} #view .o-cp .vh-ic.vh-sm{{background:#b83232!important;color:#fff!important}}
{P} .pg-help{{background:#1d2025;border-color:#30343c}}{P} .pg-help summary{{color:#c4c9d1}}{P} .pg-help summary:hover{{color:#fff}}{P} .pg-help-b{{color:#a5acb6}}
{P} .pg-chip{{background:#23262c;border-color:#3a3f48;color:#e5e7eb}}{P} .fc-btn{{color:#e5e7eb;text-decoration-color:#555c66}}{P} .fc-btn.low{{color:#ff8a80}}
{P} .sh-fig{{background:#1d2025;border-color:#30343c}}{P} .sh-fig b{{color:#f3f4f6}}{P} .sh-fig.alarm{{background:#2e1a1a;border-color:#5a2a28}}{P} .sh-fig.alarm b{{color:#ff8a80}}
{P} .sheet-legend span{{background:#1d2025;border-color:#30343c;color:#b8bec7}}
{P} .sh-tbl th,{P} .sh-tbl td{{border-bottom-color:#2a2e35}}{P} .sh-tbl thead th,{P} .sh-tbl thead th[class*=sc-]{{background:#1f2227!important;border-bottom-color:#30343c!important}}
{P} .sh-hb span{{color:#f3f4f6}}{P} .sh-pn{{color:#e5e7eb}}{P} .sh-tbl td.sh-oc{{background:#17191d}}
{P} .sh-tbl td.sh-oc.sc-exp{{background:#25282e!important}}{P} .sh-tbl td.sh-oc.sc-blue{{background:#172636!important}}{P} .sh-tbl td.sh-oc.sc-pur{{background:#261f33!important}}
{P} .sh-tbl td.sh-oc.sc-yel{{background:#2e2914!important}}{P} .sh-tbl td.sh-oc.sc-red{{background:#33191b!important}}{P} .sh-tbl td.sh-oc.sc-green{{background:#16291c!important}}
{P} .sh-tbl td.sh-oc[class*=sc-]{{color:#f3f4f6}}{P} .sh-tbl tr.sh-grp td{{background:#17191d!important;border-bottom-color:#30343c;color:#9aa1ab}}{P} .sh-tbl tr.sh-grp td b{{color:#d1d5db}}
{P} .sh-tbl .sh-to,{P} .sh-tbl thead th.sh-to{{background:#14302b!important}}
{P} .tbl tbody tr.tbl-empty>td,{P} .tbl tbody tr:only-child>td[colspan]{{background:transparent;color:#9aa1ab}}{P} .tbl-empty .te-ic{{background:#272a31}}{P} .o-rec-title{{border-bottom-color:#2a2e35}}{P} .o-rec-title h2{{color:#f3f4f6}}{P} .o-rec-title .ort-sub{{color:#b8bec7}}{P} .o-form-title h2.ort-new{{color:#7b828c}}{P} .modal-back .modal{{border-color:#30343c}}{P} .modal-back .modal-head.mh{{background:transparent;border-bottom-color:#2a2e35}}{P} .modal-back .modal-head.mh h3{{color:#f3f4f6}}{P} .modal-back .modal-head.mh .msub{{color:#9aa1ab}}{P} .mh-art{{background:#272a31}}
{P} .wa-card,{P} .wa-q-row,{P} .wa-drv,{P} .wa-log-row{{background:#1f2228;border-color:#33373f}}
{P} .wa-q-row.on,{P} .wa-drv.on{{background:#15302a;border-color:#25d366}}
{P} .wa-log-d{{background:#272a31;border-color:#33373f}}
{P} .wa-drv-av{{background:#15302a;color:#6fe0a0}}
{P} .wa-col:has(.wa-bubble){{background:#0b141a}}
{P} .wa-col .wa-bubble,{P} .wa-bubble{{background:#005c4b;color:#e9edef}}
{P} .wa-col:has(.wa-bubble) .wa-h,{P} .wa-col:has(.wa-bubble)>.sub{{color:#c9d1d9}}
{P} .wa-dots i{{background:#33373f}}
{P} .wa-how-done>span{{background:#15302a;border-color:#22543d;color:#6fe0a0}}
{P} .wa-selbar{{background:#15302a;border-color:#22543d}}
{P} .wa-more-m{{background:#1f2228;border-color:#33373f}}
{P} .wa-more-m button{{color:#d4d7dd}}
{P} .wa-more-m button:hover,{P} .wa-more>summary:hover,{P} .wa-more[open]>summary{{background:#272a31;border-color:#33373f}}
{P} .wa-switch{{border-color:#33373f}}
{P} .keep-signed{{color:#d4d7dd}}{P} .o-sheet>.co-hero{{border-bottom-color:#2a2e35!important}}{P} .o-sheet>.co-hero .co-hero-name{{color:#f3f4f6}}{P} .co-act{{background:#23262c;border-color:#3a3f48;color:#e5e7eb}}{P} .co-act:hover{{background:#2a2e35}}{P} .co-act.wa{{background:#15301f;border-color:#24563a;color:#7ee2a8}}{P} .o-button-box.co-strip .co-smart{{background:#1d2025!important;border-color:#30343c!important}}{P} .o-button-box.co-strip .co-smart b{{color:#f3f4f6!important}}{P} .o-button-box.co-strip .co-smart small{{color:#9aa1ab}}{P} .o-sheet .co-details{{border-color:#30343c!important}}{P} .tv-route{{background:#1d2025!important;border-color:#30343c!important}}{P} .tv-truck{{background:#23262c;border-color:#3a3f48}}{P} .tv-arrow i{{border-top-color:#454b55}}{P} .tv-arrow small{{color:#d1d5db!important}}{P} .tv-card{{border-color:#30343c!important}}{P} .tv-card h4{{color:#9aa1ab!important}}{P} .dlv-tw th:last-child,{P} .dlv-tw td:last-child{{background:#14302b}}{P} .dlv-tw th:last-child{{color:#5eead4}}{P} .dlv-card,{P} .dlv-tw,{P} .dlv-tw tr{{border-color:#30343c;background:transparent}}{P} .dlv-top{{background:#1d2025}}{P} .dlv-blk+.dlv-blk,{P} .dlv-list,{P} .dlv-row,{P} .dlv-tw td{{border-color:#2a2e35}}{P} .dlv-blk b,{P} .dlv-it b,{P} .dlv-qty{{color:#f3f4f6}}{P} .dlv-ico,{P} .dlv-qty,{P} .dlv-pic{{background:#272a31;border-color:#30343c}}{P} .dlv-tw th{{background:#1f2227;border-color:#30343c;color:#9aa1ab}}{P} .modal-back .modal-foot{{background:#1b1d22;border-top-color:#2a2e35}}{P} .modal-back{{background:rgba(0,0,0,.6)!important}}{P} .pg-help.pg-fhelp{{background:#1d2025}}{P} .erp-form input[type=file]{{color:#9aa1ab}}{P} .erp-form input[type=file]::file-selector-button{{background:#23262c;border-color:#3a3f48;color:#e5e7eb}}
"""


def main():
    css = strip_comments(SRC.read_text(encoding='utf-8'))
    body = walk(css)
    OUT.write_text('/* GENERATED by scripts/make-dark-css.py from app.css: do not edit by hand, edit the script. */\n'
                   + body + HAND, encoding='utf-8')
    print(f'{OUT.name}: {len(body.splitlines())} rules, {OUT.stat().st_size // 1024} KB')


if __name__ == '__main__':
    main()
