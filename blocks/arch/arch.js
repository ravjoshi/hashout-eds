/**
 * arch — image + statement card (live Anon block, "A Strategic Performance Architect"):
 * a bordered card with a wide image (top below 1024 px, bottom from 1024 px), a two-column
 * body (statement heading | copy) and the partner badge (logo + "PARTNER SINCE <year>"),
 * which the live page places in three spots by width (under the heading 768-1023, under the
 * copy from 1024, after both below 768). Schema: stardust/eds-schema/about.json (section
 * arch). Decode tier: template-slotted.
 *
 * Authoring rows (classified by content, never by index):
 *   - image row: the picture alone
 *   - heading row: the h2 (<strong> = the gradient phrase)
 *   - copy row(s): the paragraphs
 *   - partner row: the logo picture and the "PARTNER SINCE <strong>year</strong>" paragraph
 * EW4: the authored badge sits in the >= 1024 spot; the two other spots are stripped,
 * aria-hidden presentational clones.
 */

function el(tag, className, attrs = {}) {
  const n = document.createElement(tag);
  if (className) n.className = className;
  Object.entries(attrs).forEach(([k, v]) => n.setAttribute(k, v));
  return n;
}

function wrapNode(node, className, attrs) {
  const w = el('div', className, attrs);
  w.append(node);
  return w;
}

function stripInstrumentation(node) {
  node.querySelectorAll('[data-prose-index], [data-image-index]').forEach((n) => {
    n.removeAttribute('data-prose-index');
    n.removeAttribute('data-image-index');
  });
  node.removeAttribute('data-prose-index');
  node.removeAttribute('data-image-index');
  return node;
}

function rowNodes(row) {
  const out = [];
  [...row.children].forEach((cell) => {
    const kids = [...cell.children];
    if (kids.length) out.push(...kids);
    else if (cell.textContent.trim()) {
      // HARNESS-ONLY fallback (EW5): wrap the existing text nodes, never copy them
      const p = document.createElement('p');
      p.append(...cell.childNodes);
      out.push(p);
    }
  });
  return out;
}

const hasPic = (n) => n.matches('picture, img') || !!n.querySelector('picture, img');

function presentational(node, className) {
  const clone = stripInstrumentation(node.cloneNode(true));
  clone.className = className;
  clone.setAttribute('aria-hidden', 'true');
  clone.querySelectorAll('img').forEach((img) => img.setAttribute('alt', ''));
  return clone;
}

export default function decorate(block) {
  if (block.querySelector(':scope > .arch-box')) return;
  let image = null;
  let heading = null;
  const copy = [];
  const partner = [];
  [...block.children].forEach((row) => {
    const nodes = rowNodes(row);
    if (!nodes.length) return;
    const pics = nodes.filter(hasPic);
    const texts = nodes.filter((n) => !hasPic(n) && n.textContent.trim());
    if (nodes.some((n) => n.matches('h1, h2, h3, h4'))) {
      heading = nodes.find((n) => n.matches('h1, h2, h3, h4'));
      copy.push(...texts.filter((n) => n !== heading));
    } else if (pics.length && texts.length) partner.push(...nodes);
    else if (pics.length && !image) [image] = pics;
    else copy.push(...texts);
  });

  const box = el('div', 'arch-box');
  const inner = el('div', 'arch-inner', { 'data-aos': 'fade-in', 'data-aos-duration': '600' });
  const media = el('div', 'arch-media', { 'data-aos': 'fade-up', 'data-aos-delay': '250' });
  if (image) media.append(wrapNode(image, 'arch-media-box'));
  const body = el('div', 'arch-body');
  const row = el('div', 'arch-row');
  const lead = el('div', 'arch-col arch-col-lead');
  const text = el('div', 'arch-col arch-col-copy');
  if (heading) {
    lead.append(wrapNode(heading, 'arch-title', { 'data-aos': 'fade-up', 'data-aos-delay': '200' }));
  }
  copy.forEach((p, i) => {
    text.append(wrapNode(p, 'arch-text', { 'data-aos': 'fade-up', 'data-aos-delay': String(i * 50) }));
  });
  row.append(lead, text);
  if (partner.length) {
    const badge = el('div', 'arch-partner', { 'data-aos': 'fade-up' });
    partner.forEach((n) => badge.append(wrapNode(n, hasPic(n) ? 'arch-logo' : 'arch-since')));
    const md = presentational(badge, 'arch-partner arch-partner-md');
    md.setAttribute('data-aos-delay', '200');
    lead.append(md);
    text.append(wrapNode(badge, 'arch-partner-lg'));
    row.append(presentational(badge, 'arch-partner arch-partner-sm'));
  }
  body.append(row);
  inner.append(media, body);
  box.append(inner);
  block.replaceChildren(box);

  import('../../scripts/aos.js')
    .then((m) => m.default(block))
    .catch(() => {});
}
