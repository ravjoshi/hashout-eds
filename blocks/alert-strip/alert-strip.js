/**
 * alert-strip — announcement strip fixed to the viewport bottom: a line of copy and one CTA
 * link. Schema: stardust/eds-schema/index.json. Decode tier: template-slotted.
 *
 * Authoring (one cell): the copy <p>(s), then a <p> with the CTA link.
 */

function el(className) {
  const n = document.createElement('div');
  n.className = className;
  return n;
}

export default function decorate(block) {
  const nodes = [];
  block.querySelectorAll(':scope > div > div').forEach((cell) => {
    const kids = [...cell.children];
    if (kids.length) nodes.push(...kids);
    else if (cell.textContent.trim()) {
      // HARNESS-ONLY fallback (EW5): wrap the existing text nodes, never copy them
      const p = document.createElement('p');
      p.append(...cell.childNodes);
      nodes.push(p);
    }
  });
  if (!nodes.length) return;
  const inner = el('alert-strip-inner');
  const copy = el('alert-strip-copy');
  const cta = el('alert-strip-cta');
  nodes.forEach((n) => {
    const a = n.querySelector('a');
    if (a && n.textContent.trim() === a.textContent.trim()) {
      if (!a.getAttribute('aria-label')) a.setAttribute('aria-label', a.textContent.trim());
      cta.append(n);
    } else copy.append(n);
  });
  if (copy.children.length) inner.append(copy);
  if (cta.children.length) inner.append(cta);
  block.replaceChildren(inner);
}
