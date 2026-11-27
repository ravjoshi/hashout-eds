/**
 * work — engagement models (live WorkWithUs): a decorative background behind a centred heading
 * and a grid of white cards (icon, title, text). Schema:
 * stardust/eds-schema/what-we-do-web-experience.json (section 5).
 * Decode tier: template-slotted head + reconstructive cards.
 *
 * Authoring rows (classified by content, never by index):
 *   - heading row: the section heading
 *   - card rows (any number): icon picture, card title <p>, card text <p>(s)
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

// Presentation refinement only (EW2): the live heading's text sits in an inner span.
function wrapText(node) {
  [...node.childNodes].forEach((n) => {
    if (n.nodeType !== 3 || !n.textContent.trim()) return;
    const span = document.createElement('span');
    n.replaceWith(span);
    span.append(n);
  });
}

const media = (n) => (n.matches('picture, img') ? n : n.querySelector('picture, img'));
const isHeading = (n) => n.matches('h1, h2, h3, h4, h5, h6');

export default function decorate(block) {
  if (block.querySelector(':scope > .work-box')) return;
  const box = el('div', 'work-box', { 'data-aos': 'fade-in', 'data-aos-duration': '200' });
  const inner = el('div', 'work-inner');
  const title = el('div', 'work-title', { 'data-aos': 'fade-up', 'data-aos-delay': '200' });
  const grid = el('div', 'work-grid');
  let i = 0;
  [...block.children].forEach((row) => {
    const nodes = rowNodes(row);
    if (!nodes.length) return;
    if (!i && !title.children.length && nodes.every(isHeading)) {
      nodes.forEach(wrapText);
      title.append(...nodes);
      return;
    }
    const pic = nodes.find((n) => media(n) && !n.textContent.trim());
    const texts = nodes.filter((n) => n !== pic && n.textContent.trim());
    const cell = el('div', 'work-cell', { 'data-aos': 'fade-up', 'data-aos-delay': String(i * 150) });
    const card = el('div', 'work-card');
    if (pic) {
      const icon = el('div', 'work-card-icon');
      icon.append(pic);
      card.append(icon);
    }
    const [t, ...rest] = texts;
    if (t) {
      const tw = el('div', 'work-card-title');
      tw.append(t);
      card.append(tw);
    }
    if (rest.length) {
      const d = el('div', 'work-card-text');
      d.append(...rest);
      card.append(d);
    }
    cell.append(card);
    grid.append(cell);
    i += 1;
  });
  if (title.children.length) inner.append(title);
  inner.append(grid);
  box.append(el('div', 'work-bg', { 'aria-hidden': 'true' }), inner);
  block.replaceChildren(box);

  import('../../scripts/aos.js')
    .then((m) => m.default(block))
    .catch(() => {});
}
