/**
 * stats — "data with highlights": a centred title over stat cards, each a gradient value and
 * a label. Schema: stardust/eds-schema/index.json. Decode tier: template-slotted head +
 * reconstructive cards.
 *
 * Authoring rows (classified by content):
 *   - head row: the <h2>
 *   - stat rows: value <p> then label <p> (one row per stat; or two cells value | label)
 */

function el(className, attrs = {}) {
  const n = document.createElement('div');
  n.className = className;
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

// Presentation refinement only (EW2): the live title's text sits in an inner span; the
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

export default function decorate(block) {
  const rows = [...block.children];
  if (!rows.length) return;
  const inner = el('stats-inner');
  const header = el('stats-header', { 'data-aos': 'fade-up', 'data-aos-delay': '100' });
  const grid = el('stats-grid');
  let i = 0;
  rows.forEach((row) => {
    const nodes = rowNodes(row);
    if (!nodes.length) return;
    if (nodes.some((n) => n.matches('h1, h2, h3, h4, h5, h6'))) {
      nodes.forEach((n) => {
        const w = el(n.matches('h1, h2, h3, h4, h5, h6') ? 'stats-title' : 'stats-desc');
        if (n.matches('h1, h2, h3, h4, h5, h6')) richDefault(n);
        w.append(n);
        header.append(w);
      });
      return;
    }
    i += 1;
    const card = el('stats-card', { 'data-aos': 'fade-up', 'data-aos-delay': String(Math.min(i, 5) * 100) });
    const [value, ...labels] = nodes;
    const v = el('stats-value');
    v.append(value);
    card.append(v);
    if (labels.length) {
      const l = el('stats-label');
      l.append(...labels);
      card.append(l);
    }
    grid.append(card);
  });
  if (header.children.length) inner.append(header);
  inner.append(grid);
  block.replaceChildren(inner);

  import('../../scripts/aos.js')
    .then((m) => m.default(block))
    .catch(() => {});
}
