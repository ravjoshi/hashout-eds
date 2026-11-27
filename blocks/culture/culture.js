/**
 * culture — values band (live WorkWithUs): a background artwork behind a centred heading,
 * a lead paragraph and a row of white cards (icon, title, optional text).
 * Schema: stardust/eds-schema/careers.json (section culture). Decode tier: template-slotted
 * head + reconstructive cards.
 *
 * Authoring rows (classified by content, never by index):
 *   - background row: one picture alone (the band artwork)
 *   - head row: the heading (h2), then the lead <p>
 *   - card rows: the icon picture, the title <p>, optionally the text <p>(s)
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
const DELAYS = ['0', '150', '300'];

export default function decorate(block) {
  if (block.querySelector(':scope > .culture-box')) return;
  const bg = el('div', 'culture-bg');
  const inner = el('div', 'culture-inner');
  const grid = el('div', 'culture-grid');
  let title = null;
  const lead = [];
  let count = 0;
  [...block.children].forEach((row) => {
    const nodes = rowNodes(row);
    if (!nodes.length) return;
    const pics = nodes.filter(hasPic);
    const texts = nodes.filter((n) => !hasPic(n) && n.textContent.trim());
    if (pics.length && !texts.length && !bg.children.length) {
      bg.append(...pics);
      return;
    }
    const heading = nodes.find((n) => n.matches('h1, h2, h3, h4, h5, h6'));
    if (heading && !pics.length) {
      title = wrapNode(heading, 'culture-title', { 'data-aos': 'fade-up', 'data-aos-delay': '200' });
      lead.push(...texts.filter((n) => n !== heading));
      return;
    }
    const cell = el('div', 'culture-cell', {
      'data-aos': 'fade-up',
      'data-aos-delay': DELAYS[count % DELAYS.length],
    });
    const card = el('div', 'culture-card');
    pics.forEach((p) => card.append(wrapNode(p, 'culture-card-icon')));
    const [cardTitle, ...rest] = texts;
    if (cardTitle) card.append(wrapNode(cardTitle, 'culture-card-title'));
    const text = el('div', 'culture-card-text');
    text.append(...rest);
    card.append(text);
    cell.append(card);
    grid.append(cell);
    count += 1;
  });
  if (title) inner.append(title);
  if (lead.length) {
    const l = el('div', 'culture-lead', { 'data-aos': 'fade-up', 'data-aos-delay': '300' });
    l.append(...lead);
    inner.append(l);
  }
  inner.append(grid);
  const box = el('div', 'culture-box', { 'data-aos': 'fade-in', 'data-aos-duration': '200' });
  if (bg.children.length) box.append(bg);
  box.append(inner);
  block.replaceChildren(box);

  import('../../scripts/aos.js')
    .then((m) => m.default(block))
    .catch(() => {});
}
