/**
 * industries — icon-card grid ("No Two Industries Get the Same Playbook."): a title over
 * link cards, each an icon tile and a label; the whole card is the link (EW6).
 * Schema: stardust/eds-schema/index.json. Decode tier: template-slotted head +
 * reconstructive cards.
 *
 * Authoring rows (classified by content):
 *   - head row: the <h2> (any text after it stays in the head)
 *   - card rows: icon picture + a <p> holding the link (its text is the card label)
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
  const rows = [...block.children];
  if (!rows.length) return;
  const inner = el('div', 'industries-inner', { 'data-aos': 'fade-up' });
  const head = el('div', 'industries-head');
  const grid = el('div', 'industries-grid');
  rows.forEach((row) => {
    const nodes = rowNodes(row);
    if (!nodes.length) return;
    const pic = nodes.map((n) => (!n.textContent.trim() ? media(n) : null)).find(Boolean);
    const link = nodes.map((n) => (n.matches('a') ? n : n.querySelector('a'))).find(Boolean);
    if (!pic && !link) {
      nodes.forEach((n) => {
        const w = el('div', n.matches('h1, h2, h3, h4, h5, h6') ? 'industries-title' : 'industries-desc');
        w.append(n);
        head.append(w);
      });
      return;
    }
    const card = el(link ? 'a' : 'div', 'industries-card');
    if (link) card.setAttribute('href', link.getAttribute('href'));
    if (pic) {
      const logo = el('div', 'industries-card-logo');
      logo.append(pic);
      card.append(logo);
    }
    const title = el('div', 'industries-card-title');
    nodes.filter((n) => n.textContent.trim()).forEach((n) => title.append(n));
    if (link) link.replaceWith(...link.childNodes);
    card.append(title);
    grid.append(card);
  });
  if (head.children.length) inner.append(head);
  inner.append(grid);
  block.replaceChildren(inner);

  import('../../scripts/aos.js')
    .then((m) => m.default(block))
    .catch(() => {});
}
