#!/usr/bin/env python3
"""static encoder — legal page (archetype terms, block legal-page) -> DA content HTML.

Shared by the static archetype (/terms) and its sibling cluster (privacy, cookies). Reads the
page's prototype-shaped HTML (stardust/prototypes/<slug>-proposed.html) and writes the same
block rows content/terms.html was authored with.

Usage:
  python3 -I stardust/rollout/encoders/static.py \
      --source stardust/prototypes/<slug>-proposed.html --out content/<path>.html

Authored shape:
  metadata     Title, Description
  legal-page   row 1: <h1> title, subtitle <p>
               row 2: the legal copy (h2/h3/p/ul/ol, inline strong/a/br) in capture order
               row 3: last-updated <p>
  A page whose copy opens with paragraph(s) before its first heading gets the variant class
  `legal-page lede` (the block keeps those paragraphs in the copy, not the subtitle).
Strings, tags, hrefs are verbatim; link target/rel are dropped (DA strips them).
"""
import argparse
import html
import re

import lxml.html

I = ' ' * 12


def esc(v, quote=True):
    s = html.escape(v or '', quote=False)
    return s.replace('"', '&quot;') if quote else s


def inner(el):
    out = esc(el.text or '', False)
    for k in el:
        if isinstance(k.tag, str):
            out += outer(k)
        out += esc(k.tail or '', False)
    return out


def outer(el, top=False):
    t = el.tag
    if t == 'br':
        return '<br>'
    a = ' href="%s"' % esc(el.get('href')) if t == 'a' and el.get('href') is not None else ''
    if top and t in ('ul', 'ol'):
        lis = [k for k in el if isinstance(k.tag, str)]
        return f'<{t}>\n' + ''.join(f'{I}{outer(li)}\n' for li in lis) + f'{I}</{t}>'
    return f'<{t}{a}>{inner(el)}</{t}>'


def cls(root, c):
    return root.xpath(f'.//*[contains(concat(" ", @class, " "), " {c} ")]')


def encode(src):
    doc = lxml.html.fromstring(open(src, encoding='utf-8').read())
    title = doc.findtext('.//title')
    desc = doc.xpath('//meta[@name="description"]/@content')[0]
    main = doc.find('.//main')
    h1, sub = cls(main, 'legal-page__title'), cls(main, 'legal-page__subtitle')
    content, upd = cls(main, 'legal-page__content')[0], cls(main, 'legal-page__last-updated')
    kids = [k for k in content if isinstance(k.tag, str)]
    lede = bool(kids) and kids[0].tag not in ('h2', 'h3')
    row1 = [f'<h1>{inner(h1[0])}</h1>'] + [f'<p>{inner(s)}</p>' for s in sub]
    row2 = [outer(k, top=True) for k in kids]
    rows = [row1, row2] + ([[f'<p>{inner(upd[0])}</p>']] if upd else [])
    body = ''.join('        <div>\n          <div>\n' + ''.join(f'{I}{x}\n' for x in r)
                   + '          </div>\n        </div>\n' for r in rows)
    return f'''<body>
  <header></header>
  <main>
    <div>
      <div class="metadata">
        <div>
          <div>Title</div>
          <div>{esc(title, False)}</div>
        </div>
        <div>
          <div>Description</div>
          <div>{esc(desc, False)}</div>
        </div>
      </div>
    </div>
    <div>
      <div class="legal-page{' lede' if lede else ''}">
{body}      </div>
    </div>
  </main>
  <footer></footer>
</body>
'''


if __name__ == '__main__':
    ap = argparse.ArgumentParser()
    ap.add_argument('--source', required=True)
    ap.add_argument('--out', required=True)
    a = ap.parse_args()
    s = encode(a.source)
    open(a.out, 'w', encoding='utf-8').write(s)
    print(a.out, 'lede' if 'legal-page lede' in s else '', len(s))
