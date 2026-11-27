/**
 * feature-cards — FeatureCards (live AEM Guides page): a bordered rounded panel over the
 * decorative background, a centred title, then a two-column grid (one column below 768 px):
 * a large card on the left (hero image, large title, rich copy) and a stack of small cards on
 * the right (icon, title, copy). Source: stardust/current/pages/adobe-expertise-aem-guides.html.
 * Decode tier: template-slotted head + reconstructive cards.
 *
 * Authoring rows (classified by content, never by index):
 *   - title row: text only (no picture)
 *   - card rows: a picture, the card title (heading), copy <p>(s); the first card row is the
 *     large card, every later card row is a small card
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
  if (block.querySelector(':scope > .feature-cards-panel')) return;
  const panel = el('div', 'feature-cards-panel');
  const inner = el('div', 'feature-cards-inner');
  const title = el('div', 'feature-cards-title', { 'data-aos': 'fade-up' });
  const grid = el('div', 'feature-cards-grid');
  const stack = el('div', 'feature-cards-stack');
  let large = null;
  [...block.children].forEach((row) => {
    const nodes = rowNodes(row);
    if (!nodes.length) return;
    const pic = nodes.find((n) => media(n) && !n.textContent.trim());
    if (!pic) {
      title.append(...nodes);
      return;
    }
    const isLarge = !large;
    const card = el('div', `feature-cards-card ${isLarge ? 'feature-cards-card-large' : 'feature-cards-card-small'}`, {
      'data-aos': 'fade-up',
    });
    const mediaBox = el('div', isLarge ? 'feature-cards-image' : 'feature-cards-icon');
    mediaBox.append(pic);
    const body = el('div', 'feature-cards-body');
    const copy = el('div', 'feature-cards-copy');
    nodes.filter((n) => n !== pic).forEach((n) => {
      if (isHeading(n)) {
        n.classList.add('feature-cards-card-title');
        body.append(n);
      } else copy.append(n);
    });
    body.append(copy);
    card.append(mediaBox, body);
    if (isLarge) large = card;
    else stack.append(card);
  });
  if (large) grid.append(large);
  if (stack.children.length) grid.append(stack);
  if (title.children.length) inner.append(title);
  inner.append(grid);
  panel.append(el('div', 'feature-cards-bg', { 'aria-hidden': 'true' }), inner);
  block.replaceChildren(panel);

  import('../../scripts/aos.js')
    .then((m) => m.default(block))
    .catch(() => {});
}
