/**
 * text-block — session text (live TextBlock): a centred display line (gradient lead words) over
 * a sub-heading and body copy, with a slowly rotating gradient blob behind.
 * Source: stardust/prototypes/campaign-lavacon-2026-proposed.html (.text-block).
 * Schema: stardust/eds-schema/campaign-lavacon-2026.json (section 2).
 * Decode tier: template-slotted.
 *
 * Authoring rows (template-slotted: the display line comes first):
 *   - heading row (first row): the display line — a <p> (<strong> = gradient words) or a
 *     heading element (<h2>, the smaller sibling style)
 *   - body rows (any number): the sub-heading (<h2>-<h6>) and body <p>s; each row is one
 *     paragraph group — the live body separates groups with an empty paragraph (its
 *     margin collapses into the paragraph gap), here the row boundary does
 *
 * @variants left (heading left-aligned), no-bg (no gradient blob), trailing-gap (one
 *   paragraph gap below the body)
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

export default function decorate(block) {
  if (block.querySelector(':scope > .ho-container')) return;
  const heading = el('div', 'text-block-heading', { 'data-aos': 'fade-up' });
  const body = el('div', 'text-block-body', { 'data-aos': 'fade-up', 'data-aos-delay': '100' });
  const rows = [...block.children].map(rowNodes).filter((n) => n.length);
  rows.forEach((nodes, i) => {
    if (i === 0) {
      heading.append(...nodes);
      return;
    }
    const group = el('div', 'text-block-group');
    group.append(...nodes);
    body.append(group);
  });
  const inner = el('div', 'text-block-inner');
  if (heading.children.length) inner.append(heading);
  if (body.children.length) inner.append(body);
  const box = el('div', 'text-block-box');
  box.append(el('div', 'text-block-blob', { 'aria-hidden': 'true' }), inner);
  const container = el('div', 'ho-container ho-spacing ho-spacing-small');
  container.append(box);
  block.replaceChildren(container);

  import('../../scripts/aos.js')
    .then((m) => m.default(block))
    .catch(() => {});
}
