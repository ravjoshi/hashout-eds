/**
 * text-cta — text CTA banner: a rounded panel on a background image with a centred title and
 * one or two CTAs (white primary, translucent secondary). Schema:
 * stardust/eds-schema/index.json. Decode tier: template-slotted.
 *
 * Authoring (one cell, classified by content): background picture, the <h2>, optional
 * lede <p>, CTA links — primary in <strong>, secondary in <em>.
 */

function el(className, attrs = {}) {
  const n = document.createElement('div');
  n.className = className;
  Object.entries(attrs).forEach(([k, v]) => n.setAttribute(k, v));
  return n;
}

function collect(block) {
  const out = [];
  block.querySelectorAll(':scope > div > div').forEach((cell) => {
    let kids = [...cell.children];
    if (kids.length === 1 && kids[0].tagName === 'P' && kids[0].querySelector('picture, img')
        && kids[0].textContent.trim()) {
      kids = [...kids[0].childNodes].filter((n) => n.nodeType === 1);
    }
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

export default function decorate(block) {
  const nodes = collect(block);
  if (!nodes.length) return;
  const inner = el('text-cta-inner', { 'data-aos': 'fade-up' });
  const bg = el('text-cta-bg');
  const title = el('text-cta-title');
  const body = el('text-cta-body');
  const actions = el('text-cta-actions');
  nodes.forEach((n) => {
    const m = media(n);
    if (m && !n.textContent.trim()) bg.append(m);
    else if (n.matches('h1, h2, h3, h4, h5, h6')) title.append(n);
    else if (n.querySelector('a')) {
      const a = n.querySelector('a');
      if (!a.classList.contains('button')) a.classList.add('button', 'secondary');
      actions.append(n);
    } else body.append(n);
  });
  [bg, title, body, actions].forEach((w) => {
    if (w.children.length) inner.append(w);
  });
  block.replaceChildren(inner);

  import('../../scripts/aos.js')
    .then((m) => m.default(block))
    .catch(() => {});
}
