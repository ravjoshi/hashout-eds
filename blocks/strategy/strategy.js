/**
 * strategy — industry solution cards (live StrategySolutions, industries): a centred heading
 * (<strong> = the gradient phrase) over a 1 / 2-column grid of bordered cards, each an image
 * beside (from 768 px) the title and text. Decode tier: template-slotted head + reconstructive
 * cards.
 *
 * Authoring rows (classified by content, never by index):
 *   - head row: the heading
 *   - card rows: the picture, the title (h3), the text <p>(s)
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

export default function decorate(block) {
  if (block.querySelector(':scope > .strategy-inner')) return;
  const inner = el('div', 'strategy-inner', { 'data-aos': 'fade-in', 'data-aos-duration': '600' });
  const head = el('div', 'strategy-heading', { 'data-aos': 'fade-up', 'data-aos-delay': '200' });
  const grid = el('div', 'strategy-grid');
  let i = 0;
  [...block.children].forEach((row) => {
    const nodes = rowNodes(row);
    if (!nodes.length) return;
    if (!nodes.some(hasPic)) {
      head.append(...nodes);
      return;
    }
    const card = el('div', 'strategy-card', {
      'data-aos': 'fade-up', 'data-aos-delay': String(400 + i * 150),
    });
    const media = el('div', 'strategy-media');
    const body = el('div', 'strategy-body');
    nodes.forEach((n) => (hasPic(n) ? media : body).append(n));
    card.append(media, body);
    grid.append(card);
    i += 1;
  });
  if (head.children.length) inner.append(head);
  inner.append(grid);
  block.replaceChildren(inner);

  import('../../scripts/aos.js')
    .then((m) => m.default(block))
    .catch(() => {});
}
