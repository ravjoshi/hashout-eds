/**
 * systems — problem / solution grid (live TraditionalSystems): a centred title over white
 * cards (optional logo, title, optional text) staggered left/right below 1024 px and in two
 * columns above, with a pulsing radial glow behind the grid (.8 s alternate).
 * Schema: stardust/eds-schema/adobe-expertise-aem-sites.json (section 6).
 * Decode tier: template-slotted head + reconstructive cards. Every card renders its three
 * slots (logo, title, text) even when empty: the live card keeps their 24 px gaps.
 *
 * Authoring rows (classified by content, never by index):
 *   - title row: the section heading (the first row holding only a heading)
 *   - card rows (any number): optional logo picture, card title (<h3>), optional text <p>(s)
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

const media = (n) => (n.matches('picture, img') ? n : n.querySelector('picture, img'));
const isHeading = (n) => n.matches('h1, h2, h3, h4, h5, h6');

export default function decorate(block) {
  if (block.querySelector(':scope > .systems-inner')) return;
  const inner = el('div', 'systems-inner', { 'data-aos': 'fade-in', 'data-aos-duration': '200' });
  const title = el('div', 'systems-title', { 'data-aos': 'fade-up', 'data-aos-delay': '200' });
  const grid = el('div', 'systems-grid');
  let i = 0;
  [...block.children].forEach((row) => {
    const nodes = rowNodes(row);
    if (!nodes.length) return;
    if (!title.children.length && !grid.children.length
      && nodes.every((n) => isHeading(n))) {
      title.append(...nodes);
      return;
    }
    // live layout: cards 2 and 4 sit on the right edge below 1024 px
    const cls = i === 1 || i === 3 ? 'systems-cell systems-cell-end' : 'systems-cell';
    const delay = String(Math.min(i, 5) * 100);
    const cell = el('div', cls, { 'data-aos': 'fade-up', 'data-aos-delay': delay });
    const card = el('div', 'system-card');
    const logo = el('div', 'system-card-logo');
    const head = el('div', 'system-card-title');
    const text = el('div', 'system-card-text');
    nodes.forEach((n) => {
      if (media(n) && !n.textContent.trim()) logo.append(n);
      else if (isHeading(n) && !head.children.length) head.append(n);
      else if (n.textContent.trim()) text.append(n);
    });
    card.append(logo, head, text);
    cell.append(card);
    grid.append(cell);
    i += 1;
  });
  if (title.children.length) inner.append(title);
  inner.append(grid);
  block.replaceChildren(inner);

  import('../../scripts/aos.js')
    .then((m) => m.default(block))
    .catch(() => {});
}
