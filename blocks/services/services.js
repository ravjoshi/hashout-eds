/**
 * services — service cards: a centred head (title + lede) over a grid of link cards, each
 * a title, a line of copy and a turning arrow, with the hover glow (glow-card).
 * Schema: stardust/eds-schema/index.json. Decode tier: template-slotted head +
 * reconstructive cards; card-as-link (EW6 — the authored link is unwrapped after its href
 * is read).
 *
 * Authoring rows (classified by content):
 *   - head row (no link): the <h2> and the lede <p>
 *   - card rows: a heading holding the card link (its text = card title), then the copy <p>
 */

function el(tag, className, attrs = {}) {
  const n = document.createElement(tag);
  if (className) n.className = className;
  Object.entries(attrs).forEach(([k, v]) => n.setAttribute(k, v));
  return n;
}

function wrap(node, className, attrs) {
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

// Presentation refinement only (EW2): the live title's text sits in span.rich-default; the
// heading keeps its tag, its index and its text — the wrapper does not depend on the span.
function richDefault(heading) {
  [...heading.childNodes].forEach((n) => {
    if (n.nodeType !== 3 || !n.textContent.trim()) return;
    const span = document.createElement('span');
    span.className = 'rich-default';
    n.replaceWith(span);
    span.append(n);
  });
}

function glow() {
  const g = el('div', 'glow-card-glow', { 'aria-hidden': 'true' });
  g.append(el('span'), el('span'), el('span'));
  return g;
}

function arrow() {
  const icon = el('div', 'service-card-icon');
  const pos = el('div');
  const turn = el('div', 'glow-card-turn');
  turn.append(el('img', '', {
    src: `${window.hlx?.codeBasePath || ''}/blocks/services/arrow-circle.svg`,
    alt: '',
    width: '48',
    height: '48',
    loading: 'lazy',
  }));
  pos.append(turn);
  icon.append(pos);
  return icon;
}

export default function decorate(block) {
  const rows = [...block.children];
  if (!rows.length) return;
  const inner = el('div', 'services-inner', { 'data-aos': 'fade-in', 'data-aos-duration': '600' });
  const head = el('div', 'services-head');
  const grid = el('div', 'services-grid');
  let i = 0;
  rows.forEach((row) => {
    const nodes = rowNodes(row);
    if (!nodes.length) return;
    const link = nodes.map((n) => (n.matches('a') ? n : n.querySelector('a'))).find(Boolean);
    if (!link) {
      nodes.forEach((n) => {
        if (n.matches('h1, h2, h3, h4, h5, h6')) {
          head.append(wrap(n, 'services-heading', { 'data-aos': 'fade-up' }));
        } else head.append(wrap(n, 'services-body'));
      });
      return;
    }
    const cell = el('div', '', { 'data-aos': 'fade-up', 'data-aos-delay': String(Math.min(i, 5) * 100) });
    i += 1;
    const card = el('a', 'service-card glow-card', { href: link.getAttribute('href') });
    const cardInner = el('div', 'service-card-inner');
    const text = el('div', 'service-card-text');
    nodes.forEach((n) => {
      if (n.matches('h1, h2, h3, h4, h5, h6')) {
        text.append(wrap(n, 'service-card-title', { 'data-aos': 'fade-up', 'data-aos-duration': '400' }));
      } else text.append(wrap(n, 'service-card-desc'));
    });
    link.replaceWith(...link.childNodes);
    nodes.filter((n) => n.matches('h1, h2, h3, h4, h5, h6')).forEach(richDefault);
    // `no-icon` variant (campaign problem cards): the live cards carry no arrow
    if (!block.classList.contains('no-icon')) text.append(arrow());
    cardInner.append(text);
    card.append(glow(), cardInner);
    cell.append(card);
    grid.append(cell);
  });
  if (head.children.length) inner.append(head);
  inner.append(grid);
  block.replaceChildren(inner);

  import('../../scripts/aos.js')
    .then((m) => m.default(block))
    .catch(() => {});
}
