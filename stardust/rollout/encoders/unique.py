#!/usr/bin/env python3
"""unique encoder — A' sibling of the careers archetype (template `unique`) -> DA content HTML.

Reads the sibling's prototype-shaped HTML (stardust/prototypes/<slug>-proposed.html, built by
stardust/.work/render-unique/build-siblings.py) and writes the block rows the delivered blocks
read. Foreign sections (capture markup kept, data-source-component) are encoded from their
capture classes.

Usage:
  python3 -I stardust/rollout/encoders/unique.py --source stardust/prototypes/<slug>-proposed.html \
      --capture stardust/current/pages/<slug>.html --meta stardust/migrated/<path>/_meta.json \
      --out content/<path>.html --manifest stardust/.work/rollout/<unit>/media-<slug>.json \
      --scope <media scope>

Authored shape (one section per block, in page order):
  car-hero      [class `v3`: row 1 logo picture]; row: <h1>, [lede <p>], [<p><a>CTA</a></p>]
  methodology   one row per step: <h2>, picture, <h3>, then <h4> + <p> pairs
  strategy      row 1: heading (live h1 authored <h2>, highlight <strong>); per card: picture, <h3>, <p>
  impact        row 1: <h2>; one row per slide: photo, logo, quote, avatar, name, role, CTA
  work          row 1: <h2>; one row per card: icon picture, title <p>, text <p>
  logo-marquee  class `gradient shadow`: <h2> (highlight <strong>), one <p><img></p> per logo
                (the loop repeat is the block's clone)
  services      row 1: <h2>; one row per card: <h2><a>title</a></h2>, <p>
  blog-rail     row 1: <h2> [+ <p><a>VIEW ALL</a></p>]; per card: img, <h3><a>, <p>, <ul>
  cta-card      one row per card: img, kicker <p>, <h2><a>default <strong>highlight</strong></a></h2>
  metadata      Title, Description
Strings are verbatim (non-ASCII written as entities by sanitise.js afterwards).
"""
import argparse
import html
import json
import os
import re

import lxml.html

ap = argparse.ArgumentParser()
for k in ('--source', '--capture', '--meta', '--out', '--manifest', '--scope'):
    ap.add_argument(k, required=True)
ap.add_argument('--org', default='aemcoder')
ap.add_argument('--repo', default='39f437f2')
args = ap.parse_args()

PROTO = os.path.dirname(args.source)
MEDIA = []


def esc(v):
    return html.escape(v or '', quote=False)


def attr(v):
    return html.escape(v or '', quote=False).replace('"', '&quot;')


def media_url(src):
    base = os.path.basename((src or '').split('?')[0])
    for d in (PROTO, 'stardust/current'):
        f = os.path.join(d, 'assets/media', base)
        if os.path.isfile(f):
            name = re.sub(r'-[0-9a-f]{8}(\.\w+)$', r'\1', base) if d == 'stardust/current' else base
            if f not in [m['file'] for m in MEDIA]:
                MEDIA.append({'file': f, 'name': name})
            return f'https://content.da.live/{args.org}/{args.repo}/media/{args.scope}/{name}'
    raise SystemExit(f'missing media {src}')


def capture_media(src):
    """A capture (Strapi CDN) image -> the captured local file."""
    base = os.path.basename((src or '').split('?')[0])
    stem, ext = os.path.splitext(base)
    d = 'stardust/current/assets/media'
    if os.path.isfile(os.path.join(d, base)):
        return media_url(base)
    for f in sorted(os.listdir(d)):
        if f.startswith(stem + '-') and f.endswith(ext):
            return media_url(f)
    raise SystemExit(f'missing capture media {src}')


def slugify(p):
    p = p.replace("'", '-apos-').replace('%20', '-20').lower()
    return re.sub(r'-+', '-', re.sub(r'[^a-z0-9/]+', '-', p)).strip('-')


def href(h):
    h = (h or '').strip()
    if not h.startswith('/') or h.startswith('//'):
        return h
    path = h.split('#')[0].split('?')[0].rstrip('/')
    cand = '/'.join(slugify(s) for s in path.split('/'))
    for f in (f'content{cand}.html', f'content{cand}/index.html'):
        if os.path.isfile(f):
            return cand
    return h


def img(el, cap=False):
    u = capture_media(el.get('src')) if cap else media_url(el.get('src'))
    return f'<p><img src="{u}" alt="{attr(el.get("alt"))}"></p>'


def inline(el):
    out = [esc(el.text)]
    for k in el:
        if not isinstance(k.tag, str):
            out.append(esc(k.tail))
            continue
        cls = k.get('class') or ''
        if k.tag == 'span' and ('rich-highlight' in cls or 'rich-title-highlight' in cls):
            out.append(f'<strong>{inline(k)}</strong>')
        elif k.tag in ('strong', 'b'):
            out.append(f'<strong>{inline(k)}</strong>')
        elif k.tag in ('em', 'i'):
            out.append(f'<em>{inline(k)}</em>')
        elif k.tag == 'a':
            out.append(f'<a href="{attr(href(k.get("href")))}">{inline(k)}</a>')
        elif k.tag == 'br':
            out.append('<br>')
        elif k.tag == 'svg':
            pass
        else:
            out.append(inline(k))
        out.append(esc(k.tail))
    return ''.join(out)


def tidy(s):
    s = re.sub(r'\s+(</strong>)', r'\1', s)
    s = re.sub(r'(<strong>)\s+', r' \1', s)
    return re.sub(r'\s+$', '', re.sub(r'^\s+', '', s))


def text_of(el):
    return tidy(inline(el))


def label(a):
    lab = a.xpath('.//*[contains(@class,"btn-primary__label")]/span')
    return esc(lab[0].text_content()) if lab else esc(a.text_content().strip())


def cta(a):
    return f'<p><strong><a href="{attr(href(a.get("href")))}">{label(a)}</a></strong></p>'


def row(*cells):
    return '        <div>\n          <div>\n' + ''.join(
        f'            {c}\n' for c in cells if c) + '          </div>\n        </div>\n'


def block(name, rows):
    return f'    <div>\n      <div class="{name}">\n' + ''.join(rows) + '      </div>\n    </div>\n'


def to_xpath(sel):
    xp, axis = '.', '//'
    for tok in sel.split():
        if tok == '>':
            axis = '/'
            continue
        m = re.match(r'^([a-z0-9*]*)((?:\.[\w-]+)*)$', tok)
        tag = m.group(1) or '*'
        conds = ''.join(f'[contains(concat(" ", normalize-space(@class), " "), " {c} ")]'
                        for c in m.group(2).split('.')[1:])
        xp += f'{axis}{tag}{conds}'
        axis = '//'
    return xp


def css(root, sel):
    return root.xpath(to_xpath(sel))


def one(root, sel):
    r = css(root, sel)
    return r[0] if r else None


def cap_cls(root, key):
    return root.xpath(f'.//*[contains(@class,"{key}")]')


src = lxml.html.fromstring(open(args.source, encoding='utf-8').read())
meta = json.load(open(args.meta, encoding='utf-8'))
dyn = src.xpath('//main//div[contains(@class,"dynamic-page-content")]')[0]
out = []

for sec in [s for s in dyn if isinstance(s.tag, str)]:
    cls = sec.get('class') or ''
    comp = sec.get('data-source-component')
    hero = one(sec, '.car-hero')
    if hero is not None:
        v3 = 'car-hero--v3' in (hero.get('class') or '')
        rows = []
        circ = one(hero, '.car-hero__circle img')
        if circ is not None:
            rows.append(row(img(circ)))
        h1 = one(hero, '.car-hero__title')
        d = one(hero, '.car-hero__desc')
        rows.append(row(f'<h1>{text_of(h1)}</h1>', f'<p>{text_of(d)}</p>' if d is not None else '',
                        *[f'<p><a href="{attr(href(a.get("href")))}">{label(a)}</a></p>'
                          for a in css(hero, '.car-hero__cta a')]))
        out.append(block('car-hero v3' if v3 else 'car-hero', rows))
    elif comp == 'MethodologySection':
        rows = []
        for s in cap_cls(sec, 'MethodologySection_methodologySection__'):
            if 'MethodologySection_methodologySection__' not in (s.get('class') or '').split()[0]:
                continue
            cells = []
            for n in s.iter():
                if not isinstance(n.tag, str):
                    continue
                if n.tag in ('h2', 'h3', 'h4'):
                    cells.append(f'<{n.tag}>{text_of(n)}</{n.tag}>')
                elif n.tag == 'p':
                    cells.append(f'<p>{text_of(n)}</p>')
                elif n.tag == 'img':
                    cells.append(img(n))
            rows.append(row(*cells))
        out.append(block('methodology', rows))
    elif comp == 'StrategySolutions':
        h = sec.xpath('.//h1|.//h2')[0]
        rows = [row(f'<h2>{text_of(h)}</h2>')]
        for c in cap_cls(sec, 'StrategySolutions_solutionCard'):
            rows.append(row(*[img(i) for i in c.xpath('.//img')],
                            *[f'<h3>{text_of(x)}</h3>' for x in c.xpath('.//h3')],
                            *[f'<p>{text_of(x)}</p>' for x in c.xpath('.//p')]))
        out.append(block('strategy', rows))
    elif comp:
        raise SystemExit(f'{args.source}: unencodable foreign section {comp}')
    elif 'impact-wrap' in cls:
        rows = [row(*[f'<h2>{text_of(h)}</h2>' for h in css(sec, '.impact__title > *')])]
        for it in css(sec, '.impact__item'):
            name = css(it, '.rec-card__name > div')
            rows.append(row(*[img(x) for x in css(it, '.rec-card__image img')],
                            *[img(x) for x in css(it, '.rec-card__logo img')],
                            *[f'<p>{text_of(x)}</p>' for x in css(it, '.rec-card__quote')],
                            *[img(x) for x in css(it, '.rec-card__avatar img')],
                            *[f'<p>{text_of(x)}</p>' for x in name],
                            *[cta(a) for a in css(it, '.rec-card__cta a')]))
        out.append(block('impact', rows))
    elif one(sec, '.work') is not None:
        rows = [row(*[f'<h2>{text_of(h)}</h2>' for h in css(sec, '.work__title')])]
        for c in css(sec, '.work-card'):
            rows.append(row(*[img(x) for x in css(c, '.work-card__icon')],
                            *[f'<p>{text_of(x)}</p>' for x in css(c, '.work-card__title')],
                            *[f'<p>{text_of(x)}</p>' for x in css(c, '.work-card__text')]))
        out.append(block('work', rows))
    elif one(sec, '.ab-marquee') is not None:
        logos = [c.find('img') for c in css(sec, '.logo-marquee__card')]
        pairs = [(x.get('src'), x.get('alt')) for x in logos]
        half = len(pairs) // 2
        if half and len(pairs) % 2 == 0 and pairs[:half] == pairs[half:]:
            logos = logos[:half]
        out.append(block('logo-marquee gradient shadow', [row(
            *[f'<h2>{text_of(h)}</h2>' for h in css(sec, '.ab-marquee__title')],
            *[img(x) for x in logos])]))
    elif css(sec, '.services__grid'):
        rows = [row(*[f'<h2>{text_of(h)}</h2>' for h in css(sec, '.services__heading > *')])]
        for a in css(sec, 'a.service-card'):
            t = one(a, '.service-card__title')
            rows.append(row(f'<{t.tag}><a href="{attr(href(a.get("href")))}">{text_of(t)}</a></{t.tag}>',
                            *[f'<p>{text_of(x)}</p>' for x in css(a, '.service-card__desc')]))
        out.append(block('services', rows))
    elif 'blog-rail' in cls:
        head = [f'<h2>{text_of(h)}</h2>' for h in css(sec, '.blog-rail__title')]
        for b in css(sec, '.blog-rail__bar button.btn-multicolor'):
            a = b.getparent()
            if a.tag == 'a':
                head.append(f'<p><a href="{attr(href(a.get("href")))}">{esc(b.text_content().strip())}</a></p>')
        rows = [row(*head)]
        for a in css(sec, 'a.blog-card'):
            tags = ''.join(f'\n              <li>{text_of(t)}</li>' for t in css(a, '.blog-card__tag'))
            rows.append(row(*[img(x) for x in css(a, '.blog-card__media img')],
                            *[f'<h3><a href="{attr(href(a.get("href")))}">{text_of(t)}</a></h3>'
                              for t in css(a, '.blog-card__title')],
                            *[f'<p>{text_of(x)}</p>' for x in css(a, '.blog-card__excerpt')],
                            f'<ul>{tags}\n            </ul>' if tags else ''))
        out.append(block('blog-rail', rows))
    elif css(sec, '.cta-cards'):
        rows = []
        for a in css(sec, 'a.cta-card'):
            rows.append(row(*[img(x) for x in css(a, '.cta-card__img')],
                            *[f'<p>{text_of(x)}</p>' for x in css(a, '.cta-card__kicker')],
                            *[f'<{t.tag}><a href="{attr(href(a.get("href")))}">{text_of(t)}</a></{t.tag}>'
                              for t in css(a, '.cta-card__title')]))
        out.append(block('cta-card', rows))
    else:
        raise SystemExit(f'{args.source}: unencodable section {cls!r}')

md = meta.get('metadata') or {}
out.append(block('metadata', [
    '        <div>\n          <div>Title</div>\n          <div>' + esc(html.unescape(md.get('title') or ''))
    + '</div>\n        </div>\n',
    '        <div>\n          <div>Description</div>\n          <div>' + esc(html.unescape(md.get('description') or ''))
    + '</div>\n        </div>\n']))
doc = '<body>\n  <header></header>\n  <main>\n' + ''.join(out) + '  </main>\n  <footer></footer>\n</body>\n'
os.makedirs(os.path.dirname(args.out) or '.', exist_ok=True)
open(args.out, 'w', encoding='utf-8').write(doc)
os.makedirs(os.path.dirname(args.manifest), exist_ok=True)
json.dump(MEDIA, open(args.manifest, 'w'), indent=1)
print(f'{args.out}: {len(out) - 1} blocks, {len(MEDIA)} media')
