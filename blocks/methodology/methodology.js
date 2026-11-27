/**
 * methodology — alternating methodology rows (live MethodologySection, how-we-do): each row is a
 * title (left from 1024 px) beside a bordered card holding an image and a text column (kicker
 * heading, then sub-heading + paragraph pairs). Decode tier: reconstructive (one row per authored
 * block row).
 *
 * Authoring: one row per step — the title (h2), the picture, the kicker (h3), then any number of
 * h4 + paragraph pairs.
 */

function el(tag, className, attrs = {}) {
  const n = document.createElement(tag);
  if (className) n.className = className;
  Object.entries(attrs).forEach(([k, v]) => n.setAttribute(k, v));
  return n;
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

function buildRow(nodes, index) {
  const delay = String(index * 50);
  const aos = { 'data-aos': 'fade-up', 'data-aos-delay': delay };
  const section = el('div', 'methodology-row', aos);
  const title = el('div', 'methodology-title', aos);
  const card = el('div', 'methodology-card');
  const media = el('div', 'methodology-media', aos);
  const text = el('div', 'methodology-text');
  let group = null;
  nodes.forEach((n) => {
    if (hasPic(n)) {
      media.append(n);
    } else if (n.matches('h2') && !title.children.length) {
      title.append(n);
    } else if (n.matches('h1, h2, h3, h4, h5, h6')) {
      group = el('div', n.matches('h3') ? 'methodology-group methodology-kicker' : 'methodology-group', aos);
      group.append(n);
      text.append(group);
    } else if (n.textContent.trim()) {
      if (!group) {
        group = el('div', 'methodology-group', aos);
        text.append(group);
      }
      group.append(n);
    }
  });
  card.append(media, text);
  section.append(title, card);
  return section;
}

export default function decorate(block) {
  if (block.querySelector(':scope > .methodology-inner')) return;
  const inner = el('div', 'methodology-inner', { 'data-aos': 'fade-in', 'data-aos-duration': '300' });
  let i = 0;
  [...block.children].forEach((row) => {
    const nodes = rowNodes(row);
    if (!nodes.length) return;
    inner.append(buildRow(nodes, i));
    i += 1;
  });
  block.replaceChildren(inner);

  import('../../scripts/aos.js')
    .then((m) => m.default(block))
    .catch(() => {});
}
