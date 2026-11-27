#!/usr/bin/env python3
"""campaign encoder — migrated campaign page -> DA content HTML.

Shared by the campaign archetype (campaign/lavacon-2026) and its sibling cluster (template
`campaign-lavacon-2026`). Each module of the migrated page (prototype class names) becomes one
section holding one block; an unknown module fails loud (extend the encoder, never skip).

Usage:
  python3 -I stardust/rollout/encoders/campaign.py \
      --migrated stardust/migrated/<path>/index.html \
      --out content/<path>.html \
      --manifest stardust/.work/rollout/<unit>/media-<slug>.json \
      [--scope campaign] [--org aemcoder] [--repo 39f437f2]

Authored shape (content model):
  camp-header   one row: <p><a href="/"><img logo></a></p> <p><img partner></p>
  camp-hero     intro (<h1> first line, <h2> further lines, gradient words <strong>; copy <p>s) |
                callout <p>s | event <p><img icon> text</p>s | booking (title <p><strong>,
                lead <p>, <ul> fields — nested <ul> = select options, consent <p>s,
                submit <p><strong>) | highlights <p><strong>s
  services      head (<h2> + <p>) | card rows <h2><a>title</a></h2><p>copy</p>  (variant no-icon
                when the prototype cards carry no arrow image)
  text-block    display line <p> (gradient words <strong>) | sub-heading <h4> + body <p>s
  leaders       <h2> | card rows: <p><img></p><p><a href=profile>name</a></p><p>role</p>
  testimonials  <h2> | card rows: <p><img logo></p><p>quote</p><p><img avatar></p><p>name</p>
  impact        <h2> | card rows: photo, logo, quote, avatar, name, role, <p><strong><a>CTA
  feature-grid  intro <h3> + <p>s (+ icon card rows); variant compact when there are no cards
  contact-us    intro <h2><strong>lead words</strong> rest</h2> + <p> | address <p><img></p>
                + <p>s | e-mail <p><img></p><p>address</p> | form <ul> fields, checkbox <p>s,
                submit <p><strong>
  camp-footer   title <p>s (gradient words <strong>) | card title <p> | label | value rows |
                logos | badges | policy <ul> + social <p><a><img></a></p>s
  metadata      Title, Description, Nav + Footer -> /campaign/no-site-chrome (an empty path:
                the site header/footer stay empty, the campaign chrome is authored in-page)
Content is verbatim from the migrated page.
"""
import argparse
import base64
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
    'stardust/.work/rollout/media-fetch',
]
WORK_MEDIA = 'stardust/.work/rollout/campaign-media'
NO_CHROME = '/campaign/no-site-chrome'


def fail(msg):
    sys.stderr.write(f'campaign-encoder: {msg}\n')
    sys.exit(1)


def find_media(name):
    base = os.path.basename(name.split('?')[0])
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


def raster_from_svg(path):
    """A large SVG that only wraps an embedded raster (Strapi serves some photos so) is not a
    vector: extract the raster so DA stores a real image (SVG media must be pure vector, <40 KB)."""
    if not path.endswith('.svg') or os.path.getsize(path) < 40000:
        return path
    s = open(path, encoding='utf-8', errors='replace').read()
    m = re.search(r'data:image/(png|jpeg|jpg|webp);base64,([A-Za-z0-9+/=\s]+)', s)
    if not m:
        fail(f'SVG over 40 KB without an embedded raster: {path}')
    ext = 'jpg' if m.group(1) == 'jpeg' else m.group(1)
    os.makedirs(WORK_MEDIA, exist_ok=True)
    out = os.path.join(WORK_MEDIA, os.path.splitext(os.path.basename(path))[0] + '.' + ext)
    with open(out, 'wb') as f:
        f.write(base64.b64decode(re.sub(r'\s+', '', m.group(2))))
    return out


class Media:
    def __init__(self, org, repo, scope):
        self.base = f'https://content.da.live/{org}/{repo}/media/{scope}/'
        self.entries = {}

    def url(self, ref):
        local = find_media(ref or '')
        if not local:
            fail(f'media not found locally: {ref}')
        local = raster_from_svg(local)
        name = os.path.basename(local)
        self.entries[name] = local
        return self.base + name

    def img(self, el):
        src = self.url(el.get('src'))
        return f'<img src="{src}" alt="{html.escape(el.get("alt") or "")}">'


def text(el):
    return re.sub(r'\s+', ' ', el.text_content()).strip() if el is not None else ''


def raw(el):
    """Text content keeping inner spacing (verbatim strings such as 'From Broken Scrapes to ')."""
    return re.sub(r'[ \t\r\n]+', ' ', el.text_content()) if el is not None else ''


def esc(s):
    return html.escape(s, quote=False)


def site_href(href, migrated_path):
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
    out = ('/' + rel).rstrip('/') or '/'
    return out + ('#' + frag if frag else '')


def inline(el, ctx, keep_strong_class='title-gradient'):
    """Inline HTML of an element: gradient spans -> <strong>, other spans unwrapped, <br> kept,
    links re-rooted. Returns a string."""
    out = esc(el.text or '')
    for c in el:
        if not isinstance(c.tag, str):
            out += esc(c.tail or '')
            continue
        tag = c.tag.lower()
        if tag == 'span' and keep_strong_class in (c.get('class') or ''):
            out += f'<strong>{inline(c, ctx)}</strong>'
        elif tag in ('strong', 'b', 'em', 'i'):
            t = {'b': 'strong', 'i': 'em'}.get(tag, tag)
            out += f'<{t}>{inline(c, ctx)}</{t}>'
        elif tag == 'br':
            out += '<br>'
        elif tag == 'a':
            out += f'<a href="{html.escape(site_href(c.get("href"), ctx.migrated))}">{inline(c, ctx)}</a>'
        elif tag == 'img':
            out += ctx.media.img(c)
        else:
            out += inline(c, ctx)
        out += esc(c.tail or '')
    return out


def rows(*rs):
    return ''.join('<div>' + ''.join(f'<div>{c}</div>' for c in r) + '</div>' for r in rs if r)


def block(name, *rs):
    return f'<div class="{name}">{rows(*rs)}</div>'


def first(root, cls):
    found = root.find_class(cls)
    return found[0] if found else None


def ps(els, ctx):
    return ''.join(f'<p>{inline(e, ctx)}</p>' for e in els if text(e))


# ---------------------------------------------------------------- modules
def enc_camp_header(m, ctx):
    bar = first(m, 'camp-header__bar')
    if bar is None:
        bar = m
    cells = []
    for img in bar.iter('img'):
        a = next((p for p in img.iterancestors() if p.tag == 'a'), None)
        if a is not None:
            cells.append(f'<p><a href="{html.escape(site_href(a.get("href"), ctx.migrated))}">'
                         f'{ctx.media.img(img)}</a></p>')
        else:
            cells.append(f'<p>{ctx.media.img(img)}</p>')
    return block('camp-header', [''.join(cells)])


def enc_camp_hero(m, ctx):
    head = first(m, 'camp-hero__heading')
    h1s = head.findall('.//h1') if head is not None else []
    if not h1s:
        fail('camp-hero without <h1>')
    # the live heading is several <h1> lines: the first stays the page <h1> (one per page),
    # the following lines are <h2>s styled as the same display heading
    intro = ''.join(f'<{"h1" if i == 0 else "h2"}>{inline(h, ctx)}</{"h1" if i == 0 else "h2"}>'
                    for i, h in enumerate(h1s))
    desc = first(m, 'camp-hero__desc')
    intro += ps(desc.findall('p') if desc is not None else [], ctx)
    sub = first(m, 'camp-hero__sub')
    callout = ps(sub.findall('p'), ctx) if sub is not None else ''
    meta = ''
    for row in m.find_class('camp-hero__meta-row'):
        img = row.find('.//img')
        label = text(row)
        meta += f'<p>{ctx.media.img(img) if img is not None else ""}{esc(label)}</p>'
    booking = ''
    slot = first(m, 'camp-hero__slot')
    if slot is not None:
        booking += ps(slot.findall('p'), ctx)
    form = m.find('.//form')
    if form is not None:
        items = []
        for f in form.xpath('.//*[contains(concat(" ", @class, " "), " camp-input ")'
                            ' or contains(concat(" ", @class, " "), " camp-select ")]'):
            if 'camp-select' in (f.get('class') or '').split():
                btn = first(f, 'camp-select__button')
                label = (btn.get('aria-label') if btn is not None else '') or text(first(f, 'camp-select__value'))
                tpl = f.find('.//template')
                opts = re.findall(r'<li[^>]*>(.*?)</li>', lxml.html.tostring(tpl, encoding='unicode')) if tpl is not None else []
                if not opts:
                    opts = [text(li) for li in f.iter('li')]
                items.append(f'<li>{esc(label)}<ul>' + ''.join(f'<li>{esc(html.unescape(o))}</li>' for o in opts) + '</ul></li>')
            else:
                items.append(f'<li>{esc(f.get("placeholder") or f.get("aria-label") or "")}</li>')
        booking += '<ul>' + ''.join(items) + '</ul>'
        consent = first(form, 'camp-form__consent')
        if consent is not None:
            booking += ps(consent.findall('.//p'), ctx)
        submit = form.find('.//button[@type="submit"]')
        if submit is not None:
            booking += f'<p><strong>{esc(text(submit))}</strong></p>'
            booking += ps(form.find_class('camp-form__note'), ctx)
    cards = ''.join(f'<p><strong>{esc(text(c))}</strong></p>' for c in m.find_class('camp-info-card') if text(c))
    return block('camp-hero', [intro], [callout], [meta], [booking], [cards])


def enc_services(m, ctx):
    h = first(m, 'services__heading')
    h2 = h.find('.//h2') if h is not None else None
    body = first(m, 'services__body')
    head = (f'<h2>{inline(h2, ctx)}</h2>' if h2 is not None else '') + (ps(body.findall('p'), ctx) if body is not None else '')
    cards = []
    icons = 0
    for c in m.find_class('service-card'):
        t = first(c, 'service-card__title')
        d = first(c, 'service-card__desc')
        href = html.escape(site_href(c.get('href'), ctx.migrated))
        cards.append([f'<h2><a href="{href}">{esc(raw(t).strip(chr(10)))}</a></h2>'
                      + (f'<p>{inline(d, ctx)}</p>' if d is not None else '')])
        icons += len(c.xpath('.//*[contains(@class, "service-card__icon")]//img'))
    variant = 'services' if icons else 'services no-icon'
    return block(variant, [head], *cards)


def enc_text_block(m, ctx):
    h = first(m, 'text-block__heading')
    b = first(m, 'text-block__body')
    line = ''
    if h is not None:
        for c in h:
            if isinstance(c.tag, str) and c.tag in ('p', 'h2', 'h3') and text(c):
                line += f'<{c.tag}>{inline(c, ctx)}</{c.tag}>'
    # body: one authored row per paragraph group; the live empty spacer <p> separates groups
    groups, cur = [], ''
    trailing = False
    if b is not None:
        for c in b:
            if not isinstance(c.tag, str):
                continue
            if c.tag in ('h2', 'h3', 'h4', 'h5', 'h6'):
                cur += f'<{c.tag}>{inline(c, ctx)}</{c.tag}>'
            elif c.tag == 'p':
                if not text(c) and c.find('.//img') is None:
                    if cur:
                        groups.append(cur)
                    cur = ''
                    trailing = True
                    continue
                trailing = False
                # a live paragraph with blank lines (white-space: pre-line) keeps them as <br>s
                body = inline(c, ctx)
                body = re.sub(r'\n[ \t]*\n\s*', '<br><br>', body.strip())
                cur += f'<p>{body}</p>'
            elif text(c):
                fail(f'text-block: unhandled <{c.tag}>')
    if cur:
        groups.append(cur)
    classes = (m.get('class') or '').split()
    variants = [v for v, k in (('left', 'text-block--left'), ('no-bg', 'text-block--no-bg')) if k in classes]
    if trailing and groups:
        # a live body ending in an empty spacer paragraph keeps one paragraph gap below
        variants.append('trailing-gap')
    return block(' '.join(['text-block'] + variants), [line], *[[g] for g in groups])


def enc_hero_banner(m, ctx):
    """BannerWithFeatureCards without cards (campaign closing banner) -> the index `hero` block:
    background row (the home banner images the live module paints), head row (title as <h2>:
    one <h1> per page, CTA links)."""
    title = m.xpath('.//*[contains(@class, "BannerWithFeatureCards_title")]')
    if not title:
        fail('banner without a title')
    if m.xpath('.//*[contains(@class, "BannerWithFeatureCards_card")]'):
        fail('banner with feature cards: extend the encoder')
    bg = ('<p><img src="https://content.da.live/aemcoder/39f437f2/media/home/banner-bg-mobile-optimized.webp" alt=""></p>'
          '<p><img src="https://content.da.live/aemcoder/39f437f2/media/home/banner-bg-optimized.webp" alt=""></p>')
    head = f'<h2>{esc(text(title[0]))}</h2>'
    desc = m.xpath('.//*[contains(@class, "BannerWithFeatureCards_desc")]')
    if desc:
        head += f'<p>{inline(desc[0], ctx)}</p>'
    for a in m.xpath('.//a[contains(@class, "Button_primaryCTAButton")]'):
        label = esc(text(a))
        href = html.escape(site_href(a.get('href'), ctx.migrated))
        mark = 'em' if 'secondaryCta' in (a.get('class') or '') else 'strong'
        head += f'<p><{mark}><a href="{href}">{label}</a></{mark}></p>'
    return block('hero', [bg], [head])


def enc_leaders(m, ctx):
    h = first(m, 'leaders__heading')
    rs = [[f'<h2>{inline(h, ctx)}</h2>']] if h is not None else []
    for c in m.find_class('leader-card'):
        img = c.find('.//img')
        name = first(c, 'leader-card__title')
        role = first(c, 'leader-card__role')
        href = c.get('href')
        n = esc(text(name))
        name_html = f'<p><a href="{html.escape(site_href(href, ctx.migrated))}">{n}</a></p>' if href else f'<p>{n}</p>'
        pic = f'<p>{ctx.media.img(img)}</p>' if img is not None else ''
        rs.append([pic + name_html + (f'<p>{esc(text(role))}</p>' if role is not None else '')])
    return block('leaders speakers', *rs)


def enc_testimonials(m, ctx):
    t = first(m, 'testimonials__title')
    rs = [[f'<h2>{inline(t, ctx)}</h2>']] if t is not None else []
    for c in m.find_class('testimonial-card'):
        logo = first(c, 'testimonial-card__logo')
        quote = first(c, 'testimonial-card__text')
        avatar = first(c, 'testimonial-card__avatar')
        name = first(c, 'testimonial-card__name')
        cell = ''
        if logo is not None:
            cell += f'<p>{ctx.media.img(logo)}</p>'
        cell += f'<p>{inline(quote, ctx)}</p>'
        if avatar is not None:
            cell += f'<p>{ctx.media.img(avatar)}</p>'
        if name is not None:
            cell += f'<p>{esc(text(name))}</p>'
        rs.append([cell])
    return block('testimonials', *rs)


def enc_impact(m, ctx):
    t = first(m, 'impact__title')
    h = t.find('.//h1') if t is not None else None
    if h is None and t is not None:
        h = t
    rs = [[f'<h2>{inline(h, ctx)}</h2>']] if h is not None else []
    for item in m.find_class('impact__item'):
        cell = ''
        img = first(item, 'rec-card__image')
        if img is not None and img.find('.//img') is not None:
            cell += f'<p>{ctx.media.img(img.find(".//img"))}</p>'
        logo = first(item, 'rec-card__logo')
        if logo is not None and logo.find('.//img') is not None:
            cell += f'<p>{ctx.media.img(logo.find(".//img"))}</p>'
        q = first(item, 'rec-card__quote')
        if q is not None:
            cell += f'<p>{inline(q, ctx)}</p>'
        av = first(item, 'rec-card__avatar')
        if av is not None and av.find('.//img') is not None:
            cell += f'<p>{ctx.media.img(av.find(".//img"))}</p>'
        nm = first(item, 'rec-card__name')
        if nm is not None:
            role = first(nm, 'rec-card__role')
            name_div = nm.find('div')
            if name_div is not None and name_div is not role:
                cell += f'<p>{esc(text(name_div))}</p>'
            if role is not None:
                cell += f'<p>{esc(text(role))}</p>'
        cta = item.xpath('.//*[contains(@class, "rec-card__cta")]//a')
        if cta:
            label = text(first(cta[0], 'btn-primary__label')) or text(cta[0])
            cell += f'<p><strong><a href="{html.escape(site_href(cta[0].get("href"), ctx.migrated))}">{esc(label)}</a></strong></p>'
        rs.append([cell])
    return block('impact', *rs)


def enc_feature_grid(m, ctx):
    h = first(m, 'feature-grid__heading')
    b = first(m, 'feature-grid__body')
    intro = ''
    if h is not None:
        for c in h:
            if isinstance(c.tag, str) and c.tag in ('h1', 'h2', 'h3', 'h4') and text(c):
                intro += f'<{c.tag}>{inline(c, ctx)}</{c.tag}>'
    if b is not None:
        intro += ps(b.findall('p'), ctx)
    cards = m.find_class('feature-card')
    if cards:
        fail('feature-grid cards on a campaign page: extend the encoder')
    return block('feature-grid compact', [intro])


def enc_contact_us(m, ctx):
    t = first(m, 'contact-us__title')
    reach = first(t, 'contact-us__reach') if t is not None else None
    rest = first(t, 'contact-us__title-rest') if t is not None else None
    title = '<h2>'
    if reach is not None and text(reach):
        title += f'<strong>{esc(raw(reach))}</strong>'
    if rest is not None and text(rest):
        title += esc(raw(rest))
    title += '</h2>'
    lead = first(m, 'contact-us__lead')
    intro = title + (f'<p>{inline(lead, ctx)}</p>' if lead is not None else '')
    addr = first(m, 'contact-us__addr')
    addr_cell = ''
    if addr is not None:
        img = addr.find('.//img')
        if img is not None:
            addr_cell += f'<p>{ctx.media.img(img)}</p>'
        txt = first(addr, 'contact-us__addr-text')
        addr_cell += ps(txt.findall('.//p') if txt is not None else [], ctx)
    mail = first(m, 'contact-us__mail')
    mail_cell = ''
    if mail is not None:
        img = mail.find('.//img')
        if img is not None:
            mail_cell += f'<p>{ctx.media.img(img)}</p>'
        mail_cell += ps(mail.findall('.//p'), ctx)
    form = m.find('.//form')
    form_cell = ''
    if form is not None:
        fields = form.find_class('camp-input')
        form_cell += '<ul>' + ''.join(f'<li>{esc(f.get("placeholder") or f.get("aria-label") or "")}</li>' for f in fields) + '</ul>'
        for chk in form.find_class('contact-form__check'):
            span = chk.find('.//span')
            form_cell += f'<p>{esc(text(span if span is not None else chk))}</p>'
        submit = form.find('.//button[@type="submit"]')
        if submit is not None:
            form_cell += f'<p><strong>{esc(text(submit))}</strong></p>'
    return block('contact-us', [intro], [addr_cell], [mail_cell], [form_cell])


def enc_camp_footer(m, ctx):
    t = first(m, 'camp-footer__title')
    title = ''.join(f'<p>{inline(p, ctx)}</p>' for p in t.findall('p') if text(p)) if t is not None else ''
    ct = first(m, 'camp-footer__card-title')
    card_title = ps(ct.findall('p'), ctx) if ct is not None else ''
    detail_rows = []
    for r in m.find_class('camp-footer__row'):
        lab = first(r, 'camp-footer__label')
        val = first(r, 'camp-footer__value')
        detail_rows.append([f'<p>{esc(raw(lab).strip())}</p>', f'<p>{esc(raw(val).strip())}</p>'])
    logos = first(m, 'camp-footer__logos')
    logo_cell = ''
    if logos is not None:
        for img in logos.iter('img'):
            a = next((p for p in img.iterancestors() if p.tag == 'a'), None)
            if a is not None:
                logo_cell += f'<p><a href="{html.escape(site_href(a.get("href"), ctx.migrated))}">{ctx.media.img(img)}</a></p>'
            else:
                logo_cell += f'<p>{ctx.media.img(img)}</p>'
    certs = m.find_class('camp-footer__certs')
    cert_cell = ''
    if certs:
        cert_cell = ''.join(f'<p>{ctx.media.img(img)}</p>' for img in certs[0].iter('img'))
    legal = first(m, 'camp-footer__legal')
    legal_cell = ''
    if legal is not None:
        pol = first(legal, 'camp-footer__policies')
        if pol is not None:
            legal_cell += '<ul>' + ''.join(
                f'<li><a href="{html.escape(site_href(a.get("href"), ctx.migrated))}">{esc(text(a))}</a></li>'
                for a in pol.iter('a')) + '</ul>'
        soc = first(legal, 'camp-footer__social')
        if soc is not None:
            for a in soc.iter('a'):
                img = a.find('.//img')
                legal_cell += f'<p><a href="{html.escape(a.get("href"))}">{ctx.media.img(img)}</a></p>'
    return block('camp-footer', [title], [card_title], *detail_rows, [logo_cell], [cert_cell], [legal_cell])


def enc_foreign(m, ctx):
    comp = m.get('data-source-component')
    if comp == 'BannerWithFeatureCards':
        return enc_hero_banner(m, ctx)
    fail(f'foreign section {comp}: extend the encoder')


class Ctx:
    def __init__(self, migrated, media):
        self.migrated = migrated
        self.media = media


def encode(args):
    doc = lxml.html.parse(args.migrated).getroot()
    body = doc.find('.//body')
    main = doc.find('.//main')
    if main is None:
        fail('no <main>')
    ctx = Ctx(args.migrated, Media(args.org, args.repo, args.scope))
    sections = []
    header = body.find_class('camp-header')
    if header:
        sections.append(enc_camp_header(header[0], ctx))
    dispatch = [
        ('camp-hero', enc_camp_hero), ('services__grid', enc_services), ('text-block', enc_text_block),
        ('leaders', enc_leaders), ('testimonials', enc_testimonials), ('impact', enc_impact),
        ('feature-grid', enc_feature_grid), ('contact-us', enc_contact_us),
        ('campaign-foreign', enc_foreign),
    ]
    content = first(main, 'dynamic-page-content')
    if content is None:
        content = main
    for mod in content:
        if not isinstance(mod.tag, str):
            continue
        hit = None
        for cls, fn in dispatch:
            node = mod if cls in (mod.get('class') or '').split() else first(mod, cls)
            if node is not None:
                hit = (cls, fn, node)
                break
        if not hit:
            if text(mod) or mod.find('.//img') is not None:
                fail(f'unknown module: <{mod.tag} class="{mod.get("class")}"> {text(mod)[:60]}')
            continue
        cls, fn, node = hit
        if cls == 'services__grid':
            node = mod
        sections.append(fn(node, ctx))
    footer = body.find_class('camp-footer')
    if footer:
        sections.append(enc_camp_footer(footer[0], ctx))

    title_el = doc.find('.//title')
    title = text(title_el)
    d = doc.xpath('//meta[@name="description"]/@content')
    desc = d[0].strip() if d else ''
    meta = [('Title', esc(title)), ('Description', esc(desc))]
    if header:
        meta.append(('Nav', NO_CHROME))
    if footer:
        meta.append(('Footer', NO_CHROME))
    meta_block = '<div class="metadata">' + ''.join(
        f'<div><div>{k}</div><div>{v}</div></div>' for k, v in meta) + '</div>'
    sections.append(meta_block)

    out = '<body>\n  <header></header>\n  <main>\n' + ''.join(
        f'    <div>{s}</div>\n' for s in sections) + '  </main>\n  <footer></footer>\n</body>\n'
    os.makedirs(os.path.dirname(args.out), exist_ok=True)
    with open(args.out, 'w', encoding='utf-8') as f:
        f.write(out)
    if args.manifest:
        os.makedirs(os.path.dirname(args.manifest), exist_ok=True)
        with open(args.manifest, 'w', encoding='utf-8') as f:
            json.dump([{'file': p} for p in sorted(set(ctx.media.entries.values()))], f, indent=1)
    print(f'{args.out}: {len(sections) - 1} blocks, {len(ctx.media.entries)} media')


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--migrated', required=True)
    ap.add_argument('--out', required=True)
    ap.add_argument('--manifest')
    ap.add_argument('--scope', default='campaign')
    ap.add_argument('--org', default='aemcoder')
    ap.add_argument('--repo', default='39f437f2')
    encode(ap.parse_args())


if __name__ == '__main__':
    main()
