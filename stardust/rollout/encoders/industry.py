#!/usr/bin/env python3
"""industry encoder — A' industry page (archetype industries-bfsi markup) -> DA content HTML.

Shared by the industry archetype (/industries/bfsi) and its sibling cluster (template
`industries-bfsi`). Reads the page's prototype-shaped HTML (stardust/prototypes/<slug>-proposed
.html: root-relative hrefs, assets/media/<file> images) and writes the same block rows the
archetype content was authored with.

Usage:
  python3 -I stardust/rollout/encoders/industry.py \
      --source stardust/prototypes/<slug>-proposed.html \
      --capture stardust/current/pages/<slug>.html \
      --meta stardust/migrated/<path>/_meta.json \
      --out content/<path>.html \
      --manifest stardust/.work/rollout/<unit>/media-<slug>.json \
      [--scope industries] [--org aemcoder] [--repo 39f437f2]

Authored shape (one section per block, in page order):
  ind-hero    row 1: <p><a href=mp4>mp4</a></p> (source CDN URL from the capture, A-6 hotlink)
              row 2: <h1>, lede <p>
  ind-about   row 1: partner logo; row 2: <h2> (keyword <strong>), copy <p>, <p><strong><a>
              row 3: client logos, one <p><img></p> each (the loop repeats are block clones)
  systems     row 1: <h2>; one row per card: <p><img></p>, <h3>, <p>
  stack       row 1: <h2>; row 2: image; one row per card: <p><img></p>, <h3>, <p>
  services    row 1: <h2>; one row per card: <h2><a>title</a></h2>, <p>
  expert      class `expert speaks reveal`: <h2>; portrait; [company logo]; quote <p>;
              name <p> + role <p>; <p><strong><a>
  impact      row 1: <h2>; one row per slide: photo, logo, quote, avatar, name, role, CTA
  blog-rail   row 1: <h2> [+ <p><a>VIEW ALL</a></p>]; one row per card: img, <h3><a>, <p>, <ul>
  cta-card    one row per card: img, kicker <p>, <h2><a>default <strong>highlight</strong></a></h2>
  metadata    Title, Description
Internal hrefs resolve to the delivered path when content/<path>.html exists (lowercase,
non-alphanumerics -> '-', "'" -> '-apos-'), else stay as captured. Strings are verbatim; the
prototype's presentational spans are unwrapped (rich-highlight -> <strong>).
"""
import argparse
import html
import json
import os
import re

import lxml.html

ap = argparse.ArgumentParser()
ap.add_argument('--source', required=True)
ap.add_argument('--capture', required=True)
ap.add_argument('--meta', required=True)
ap.add_argument('--out', required=True)
ap.add_argument('--manifest', required=True)
ap.add_argument('--scope', default='industries')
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
            if f not in [m['file'] for m in MEDIA]:
                MEDIA.append({'file': f, 'name': base})
            return f'https://content.da.live/{args.org}/{args.repo}/media/{args.scope}/{base}'
    raise SystemExit(f'missing media {src}')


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


def img(el):
    return f'<p><img src="{media_url(el.get("src"))}" alt="{attr(el.get("alt"))}"></p>'


def inline(el, keep_strong=True):
    """Inner HTML of an authored node, verbatim text: spans unwrapped (rich-highlight ->
    <strong>), strong/em/a kept, everything else reduced to its text."""
    out = [esc(el.text)]
    for k in el:
        if not isinstance(k.tag, str):
            out.append(esc(k.tail))
            continue
        cls = k.get('class') or ''
        if k.tag == 'span' and 'rich-highlight' in cls:
            out.append(f'<strong>{inline(k)}</strong>')
        elif k.tag in ('strong', 'b') and keep_strong:
            out.append(f'<strong>{inline(k)}</strong>')
        elif k.tag in ('em', 'i'):
            out.append(f'<em>{inline(k)}</em>')
        elif k.tag == 'a':
            out.append(f'<a href="{attr(href(k.get("href")))}">{inline(k)}</a>')
        elif k.tag == 'br':
            out.append('<br>')
        else:
            out.append(inline(k))
        out.append(esc(k.tail))
    return ''.join(out)


def tidy(s):
    """Trailing whitespace inside the heading-span markup (rich spans carry a trailing space)."""
    s = re.sub(r'\s+(</strong>)', r'\1', s)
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
    """The few CSS shapes this encoder uses (tag, .class, tag.class, descendant, '>', '*')
    as XPath (lxml's cssselect needs a package the project does not ship)."""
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


src = lxml.html.fromstring(open(args.source, encoding='utf-8').read())
cap = open(args.capture, encoding='utf-8').read()
meta = json.load(open(args.meta, encoding='utf-8'))
main = src.find('.//main')
out = []

for sec in [s for s in main if isinstance(s.tag, str)]:
    cls = sec.get('class') or ''
    if 'ind-hero-wrap' in cls:
        m = re.search(r'<source[^>]+src="([^"]+\.mp4[^"]*)"', cap)
        rows = []
        if m:
            u = html.unescape(m.group(1))
            rows.append(row(f'<p><a href="{attr(u)}">{esc(u)}</a></p>'))
        h1 = one(sec, 'h1')
        d = one(sec, '.ind-hero__desc')
        rows.append(row(f'<h1>{text_of(h1)}</h1>' if h1 is not None else '',
                        f'<p>{text_of(d)}</p>' if d is not None else ''))
        out.append(block('ind-hero', rows))
    elif 'ind-about-wrap' in cls:
        rows = []
        lg = one(sec, '.ind-about__logo img')
        if lg is not None:
            rows.append(row(img(lg)))
        t = one(sec, '.ind-about__title')
        d = css(sec, '.ind-about__desc')
        a = css(sec, '.ind-about__cta a')
        rows.append(row(f'<h2>{text_of(t)}</h2>' if t is not None else '',
                        *[f'<p>{text_of(x)}</p>' for x in d], *[cta(x) for x in a]))
        logos = [c.find('img') for c in css(sec, '.ind-gallery__card')
                 if c.get('aria-hidden') != 'true']
        if logos:
            rows.append(row(*[img(x) for x in logos if x is not None]))
        out.append(block('ind-about', rows))
    elif css(sec, '.systems__grid'):
        rows = [row(*[f'<h2>{text_of(h)}</h2>' for h in css(sec, '.systems__title')])]
        for c in css(sec, '.system-card'):
            rows.append(row(*[img(x) for x in css(c, '.system-card__logo img')],
                            *[f'<h3>{text_of(x)}</h3>' for x in css(c, '.system-card__title')],
                            *[f'<p>{text_of(x)}</p>' for x in css(c, '.system-card__text')]))
        out.append(block('systems', rows))
    elif css(sec, '.stack'):
        rows = [row(*[f'<h2>{text_of(h)}</h2>' for h in css(sec, '.stack__title')])]
        li = one(sec, '.stack__image img')
        if li is not None:
            rows.append(row(img(li)))
        for c in css(sec, '.stack-card'):
            rows.append(row(*[img(x) for x in css(c, '.stack-card__icon')],
                            *[f'<h3>{text_of(x)}</h3>' for x in css(c, '.stack-card__title')],
                            *[f'<p>{text_of(x)}</p>' for x in css(c, '.stack-card__text')]))
        out.append(block('stack', rows))
    elif css(sec, '.services__grid'):
        rows = [row(*[f'<h2>{text_of(h)}</h2>' for h in css(sec, '.services__heading > *')])]
        for a in css(sec, 'a.service-card'):
            t = one(a, '.service-card__title')
            rows.append(row(f'<{t.tag}><a href="{attr(href(a.get("href")))}">{text_of(t)}</a></{t.tag}>',
                            *[f'<p>{text_of(x)}</p>' for x in css(a, '.service-card__desc')]))
        out.append(block('services', rows))
    elif css(sec, '.expert-card'):
        rows = [row(*[f'<h2>{text_of(h)}</h2>' for h in css(sec, '.expert__heading')])]
        rows += [row(img(x)) for x in css(sec, '.expert-card__image')]
        rows += [row(img(x)) for x in css(sec, '.expert-card__logo')]
        rows += [row(f'<p>{text_of(x)}</p>') for x in css(sec, '.expert-card__quote')]
        rows.append(row(*[f'<p>{text_of(x)}</p>' for x in css(sec, '.expert-card__person > *')]))
        rows += [row(cta(a)) for a in css(sec, '.expert-card__foot a.btn-primary')]
        out.append(block('expert speaks reveal', rows))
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
    '        <div>\n          <div>Title</div>\n          <div>' + esc(md.get('title')) + '</div>\n        </div>\n',
    '        <div>\n          <div>Description</div>\n          <div>' + esc(md.get('description'))
    + '</div>\n        </div>\n']))
doc = '<body>\n  <header></header>\n  <main>\n' + ''.join(out) + '  </main>\n  <footer></footer>\n</body>\n'
os.makedirs(os.path.dirname(args.out), exist_ok=True)
open(args.out, 'w', encoding='utf-8').write(doc)
os.makedirs(os.path.dirname(args.manifest), exist_ok=True)
json.dump(MEDIA, open(args.manifest, 'w'), indent=1)
print(f'{args.out}: {len(out) - 1} blocks, {len(MEDIA)} media')
