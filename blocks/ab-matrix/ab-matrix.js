/**
 * ab-matrix — stats row (live MatrixCard, plain variant): value over label, 4 columns
 * (2 below 640 px). Schema: stardust/eds-schema/about.json (section ab-matrix).
 * Decode tier: reconstructive (one item per authored row).
 *
 * Authoring: one row per stat — the value <p>, then the label <p> (one cell or two cells).
 */

function el(tag, className) {
  const n = document.createElement(tag);
  n.className = className;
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

export default function decorate(block) {
  if (block.querySelector(':scope > .ab-matrix-item')) return;
  const items = [];
  [...block.children].forEach((row) => {
    const nodes = rowNodes(row).filter((n) => n.textContent.trim());
    if (!nodes.length) return;
    const [value, ...label] = nodes;
    const item = el('div', 'ab-matrix-item');
    const v = el('div', 'ab-matrix-value');
    v.append(value);
    item.append(v);
    if (label.length) {
      const l = el('div', 'ab-matrix-label');
      l.append(...label);
      item.append(l);
    }
    items.push(item);
  });
  block.replaceChildren(...items);
}
