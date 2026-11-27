#!/usr/bin/env python3
"""article encoder — migrated article page (blog-hero + blog-article) -> DA content HTML.

Shared by the article archetype and its sibling cluster (template `article`).

Usage:
  python3 -I stardust/rollout/encoders/article.py \
      --migrated stardust/migrated/<path>/index.html \
      --capture stardust/current/pages/<slug>.html \
      --out content/<path>.html \
      --manifest stardust/.work/rollout/<unit>/media-<slug>.json \
      [--scope blog] [--org aemcoder] [--repo 39f437f2]

Authored shape (content model):
  section 1  blog-hero      row 1: one <p> per tag
                            row 2: <h1> title
                            row 3: avatar <img> | <p>author</p><p>date • n min read</p>
  section 2  blog-article   row 1: read-time label ("10 MIN READ")
             + the article body as DEFAULT CONTENT after the block (headings, paragraphs,
               lists, blockquotes, images as <p><img></p>); a source <table> becomes a
               `table` block in place; blog-article moves all of it into its card.
  section 3  metadata       Title, Description (card excerpt), Image (card image),
                            Publication-Date (ISO), Template: article
Content is verbatim from the migrated page; <span> wrappers are unwrapped (DA drops them).
Listing fields (description / image / publish_date) come from the capture's __NEXT_DATA__.
"""
import argparse
import copy
import glob
import html
import json
import os
import re
import sys

import lxml.html

MEDIA_DIRS = [
    'stardust/migrated/assets/media',
    'stardust/prototypes/assets/media',
    'stardust/current/assets/media',
    'stardust/.work/rollout/media-fetch',  # uncaptured images fetched by the uploader
]
BODY_TAGS = {'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'p', 'ul', 'ol', 'blockquote', 'pre',
             'img', 'picture', 'figure', 'hr'}


def fail(msg):
    sys.stderr.write(f'article-encoder: {msg}\n')
    sys.exit(1)


def find_media(name):
    """Resolve a media file name (possibly without the capture hash suffix) to a local file."""
    base = os.path.basename(name)
    for d in MEDIA_DIRS:
        p = os.path.join(d, base)
        if os.path.isfile(p):
            return p
    stem, ext = os.path.splitext(base)
    for d in MEDIA_DIRS:
        hits = sorted(glob.glob(os.path.join(d, f'{glob.escape(stem)}*{ext}')))
        if hits:
            return hits[0]
    return None


def unwrap_spans(el):
    for span in el.xpath('.//span'):
        span.drop_tag()
    return el


def strip_attrs(el, keep=('href', 'src', 'alt', 'title')):
    for node in el.iter():
        if not isinstance(node.tag, str):
            continue
        for a in list(node.attrib):
            if a not in keep:
                del node.attrib[a]
    return el


def ser(el):
    return lxml.html.tostring(el, encoding='unicode', method='html').strip()


def esc(s):
    return html.escape(s, quote=False)


class Media:
    def __init__(self, org, repo, scope):
        self.base = f'https://content.da.live/{org}/{repo}/media/{scope}/'
        self.entries = {}

    def url(self, ref):
        local = find_media(ref)
        source = None
        if not local:
            if not re.match(r'^https?://', ref or ''):
                fail(f'media not found locally: {ref}')
            # not captured (e.g. a listing card image): the uploader fetches it from source
            local = os.path.join(MEDIA_DIRS[-1], os.path.basename(ref.split('?')[0]))
            source = ref
        name = os.path.basename(local)
        self.entries[name] = (local, source)
        return self.base + name


def site_href(href, migrated_path):
    """Migrated static links (../../x/index.html) -> site root-relative (/x/)."""
    if not href or re.match(r'^(?:[a-z]+:|//|#)', href, re.I) or href.startswith('/'):
        return href
    root = os.path.normpath('stardust/migrated')
    page_dir = os.path.dirname(os.path.normpath(migrated_path))
    path, _, frag = href.partition('#')
    target = os.path.normpath(os.path.join(page_dir, path))
    rel = os.path.relpath(target, root).replace(os.sep, '/')
    if rel.startswith('..'):
        return href
    rel = re.sub(r'(^|/)index\.html$', r'\1', rel)
    out = ('/' + rel).rstrip('/') or '/'  # EDS pages are leaves: /x, never /x/
    return out + ('#' + frag if frag else '')


def encode_table(table, migrated):
    """<table> -> `table` block: one block row per table row, one cell per th/td.
    The first row is the header row (the block renders it as <thead>)."""
    rows = []
    for tr in table.iter('tr'):
        cells = []
        for c in tr:
            if not isinstance(c.tag, str) or c.tag not in ('th', 'td'):
                continue
            c = strip_attrs(unwrap_spans(copy.deepcopy(c)))
            for a in c.iter('a'):
                a.set('href', site_href(a.get('href') or '', migrated))
            inner = (esc(c.text) if c.text else '') + ''.join(ser(k) for k in c)
            cells.append(f'<div>{inner.strip()}</div>')
        rows.append('<div>' + ''.join(cells) + '</div>')
    if not table.xpath('.//thead') and not table.xpath('.//th'):
        fail('table without a header row')
    return '<div class="table">' + ''.join(rows) + '</div>'


def next_data_blog(capture_path):
    if not capture_path or not os.path.isfile(capture_path):
        return {}
    s = open(capture_path, encoding='utf-8').read()
    m = re.search(r'<script id="__NEXT_DATA__" type="application/json">(.*?)</script>', s, re.S)
    if not m:
        return {}
    data = json.loads(m.group(1))
    page = data.get('props', {}).get('pageProps', {}).get('page', {}) or {}
    for blk in page.get('blocks') or []:
        if isinstance(blk, dict) and isinstance(blk.get('blog'), dict):
            return blk['blog']
    return {}


def text(el):
    return re.sub(r'\s+', ' ', el.text_content()).strip() if el is not None else ''


def encode(args):
    doc = lxml.html.parse(args.migrated).getroot()
    main = doc.find('.//main')
    if main is None:
        fail('no <main> in migrated page')
    media = Media(args.org, args.repo, args.scope)

    hero = main.find_class('blog-hero')
    article = main.find_class('blog-article')
    if not hero or not article:
        fail('migrated page lacks .blog-hero / .blog-article')
    hero, article = hero[0], article[0]

    # ---- blog-hero rows
    tags = [text(t) for t in hero.find_class('blog-hero__tag') if text(t)]
    h1 = hero.find('.//h1')
    if h1 is None:
        fail('hero has no <h1>')
    h1 = strip_attrs(unwrap_spans(copy.deepcopy(h1)))
    avatar = hero.find_class('blog-hero__avatar')
    avatar_img = avatar[0].find('.//img') if avatar else None
    name_el = hero.find_class('blog-hero__author-name')
    meta_el = hero.find_class('blog-hero__author-meta')

    rows = []
    if tags:
        rows.append('<div><div>' + ''.join(f'<p>{esc(t)}</p>' for t in tags) + '</div></div>')
    rows.append(f'<div><div>{ser(h1)}</div></div>')
    author_cells = []
    if avatar_img is not None:
        src = media.url(avatar_img.get('src'))
        alt = html.escape(avatar_img.get('alt') or (text(name_el[0]) if name_el else ''))
        author_cells.append(f'<div><img src="{src}" alt="{alt}"></div>')
    details = ''.join(f'<p>{esc(text(e[0]))}</p>' for e in (name_el, meta_el) if e and text(e[0]))
    if details:
        author_cells.append(f'<div>{details}</div>')
    if author_cells:
        rows.append('<div>' + ''.join(author_cells) + '</div>')
    hero_html = '<div class="blog-hero">' + ''.join(rows) + '</div>'

    # ---- blog-article: read-time row + body as default content
    rt = article.find_class('blog-article__read-time')
    read_time = text(rt[0]) if rt else ''
    body = article.find_class('blog-article__body')
    if not body:
        fail('article has no .blog-article__body')
    body_parts = []
    for child in body[0]:
        if not isinstance(child.tag, str):
            continue
        tag = child.tag.lower()
        klass = child.get('class') or ''
        if tag == 'div' and 'blog-article__image-wrapper' in klass:
            imgs = child.findall('.//img')
            if len(imgs) != 1 or text(child):
                fail('image wrapper without exactly one image')
            alt = html.escape(imgs[0].get('alt') or '')
            body_parts.append(f'<p><img src="{media.url(imgs[0].get("src"))}" alt="{alt}"></p>')
            continue
        if tag == 'table':
            body_parts.append(encode_table(child, args.migrated))
            continue
        if tag not in BODY_TAGS:
            if text(child) or child.find('.//img') is not None:
                fail(f'unhandled body element <{tag}>: {text(child)[:60]}')
            continue
        el = strip_attrs(unwrap_spans(copy.deepcopy(child)))
        for a in el.iter('a'):
            a.set('href', site_href(a.get('href') or '', args.migrated))
        for img in el.iter('img'):
            img.set('src', media.url(img.get('src')))
            img.set('alt', img.get('alt') or '')
        body_parts.append(ser(el))
    article_block = ('<div class="blog-article"><div><div>'
                     + (f'<p>{esc(read_time)}</p>' if read_time else '')
                     + '</div></div></div>')

    # ---- metadata (Listings contract)
    blog = next_data_blog(args.capture)
    title_el = doc.find('.//title')
    title = text(title_el) if title_el is not None else text(h1)
    desc = (blog.get('description') or '').strip()
    if not desc:
        d = doc.xpath('//meta[@name="description"]/@content')
        desc = d[0].strip() if d else ''
    meta_rows = [('Title', esc(title)), ('Description', esc(desc))]
    image = (blog.get('image') or {}).get('url')
    if image:
        alt = html.escape((blog.get('image') or {}).get('alternativeText') or title)
        meta_rows.append(('Image', f'<img src="{media.url(image)}" alt="{alt}">'))
    pub = (blog.get('publish_date') or '').strip()
    if pub:
        if not re.match(r'^\d{4}-\d{2}-\d{2}$', pub):
            fail(f'publish_date not ISO: {pub}')
        meta_rows.append(('Publication-Date', pub))
    meta_rows.append(('Template', 'article'))
    meta_html = '<div class="metadata">' + ''.join(
        f'<div><div>{k}</div><div>{v}</div></div>' for k, v in meta_rows) + '</div>'

    out = ('<body>\n  <header></header>\n  <main>\n'
           f'    <div>\n      {hero_html}\n    </div>\n'
           f'    <div>\n      {article_block}\n      '
           + '\n      '.join(body_parts) + '\n    </div>\n'
           f'    <div>\n      {meta_html}\n    </div>\n'
           '  </main>\n  <footer></footer>\n</body>\n')
    os.makedirs(os.path.dirname(args.out), exist_ok=True)
    with open(args.out, 'w', encoding='utf-8') as f:
        f.write(out)
    if args.manifest:
        os.makedirs(os.path.dirname(args.manifest), exist_ok=True)
        with open(args.manifest, 'w', encoding='utf-8') as f:
            json.dump([dict({'file': p, 'name': n}, **({'source': src} if src else {}))
                       for n, (p, src) in sorted(media.entries.items())], f, indent=2)
    print(f'{args.out}: tags {len(tags)}, body {len(body_parts)} elements, '
          f'media {len(media.entries)}, pub {pub or "-"}')


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--migrated', required=True)
    ap.add_argument('--capture')
    ap.add_argument('--out', required=True)
    ap.add_argument('--manifest')
    ap.add_argument('--scope', default='blog')
    ap.add_argument('--org', default='aemcoder')
    ap.add_argument('--repo', default='39f437f2')
    encode(ap.parse_args())


if __name__ == '__main__':
    main()
