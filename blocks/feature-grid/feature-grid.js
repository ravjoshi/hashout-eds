/**
 * feature-grid — intro heading and copy over a row of frosted feature cards (icon + title)
 * with a slowly rotating gradient blob behind (live FeatureGrid, rotate 18 s linear).
 * Schema: stardust/eds-schema/adobe-expertise-aem-sites.json (sections 5 and 10).
 * Decode tier: template-slotted intro + reconstructive cards.
 *
 * Authoring rows (classified by content, never by index):
 *   - intro row: the heading and its body <p>(s) (no picture)
 *   - card rows (any number): icon picture + card title (<h3>)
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
  if (block.querySelector(':scope > .feature-grid-box')) return;
  const intro = el('div', 'feature-grid-intro', { 'data-aos': 'fade-up' });
  const heading = el('div', 'feature-grid-heading');
  const body = el('div', 'feature-grid-body');
  const cards = el('div', 'feature-grid-row');
  let i = 0;
  // `no-icon` variant (live cards without an icon): every row after the intro row is a card
  const noIcon = block.classList.contains('no-icon');
  [...block.children].forEach((row, r) => {
    const nodes = rowNodes(row);
    if (!nodes.length) return;
    const pic = nodes.find((n) => media(n) && !n.textContent.trim());
    if (pic || (noIcon && r > 0)) {
      const card = el('div', 'feature-card', { 'data-aos': 'fade-up', 'data-aos-delay': String(i * 50) });
      if (pic) {
        const icon = el('div', 'feature-card-icon');
        icon.append(pic);
        card.append(icon);
      }
      const title = el('div', 'feature-card-title');
      title.append(...nodes.filter((n) => n !== pic && n.textContent.trim()));
      card.append(title);
      cards.append(card);
      i += 1;
      return;
    }
    nodes.forEach((n) => {
      // leading headings (one or several lines) form the heading; later nodes are the body
      if (isHeading(n) && !body.children.length) heading.append(n);
      else if (n.textContent.trim()) body.append(n);
    });
  });
  if (heading.children.length) intro.append(heading);
  if (body.children.length) intro.append(body);
  const inner = el('div', 'feature-grid-inner');
  if (intro.children.length) inner.append(intro);
  inner.append(cards);
  const box = el('div', 'feature-grid-box');
  box.append(el('div', 'feature-grid-blob', { 'aria-hidden': 'true' }), inner);
  block.replaceChildren(box);

  import('../../scripts/aos.js')
    .then((m) => m.default(block))
    .catch(() => {});
}
