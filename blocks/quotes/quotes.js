/**
 * quotes — "What you are up against" (live QuotesSection): a centred heading over two columns of
 * white quote cards that alternate left / right inside their column, with a pulsing conic glow
 * behind them. Schema: stardust/eds-schema/what-we-do-web-experience.json (section 1).
 * Decode tier: template-slotted head + reconstructive cards.
 *
 * Authoring rows (classified by content, never by index):
 *   - heading row: the section heading
 *   - card rows (any number): the quote <p>; with two <p>s the first is the eyebrow
 * The first column takes the first half of the cards (rounded up), the second the rest.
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

const isHeading = (n) => n.matches('h1, h2, h3, h4, h5, h6');

function buildCard(texts) {
  const card = el('div', 'quote-card');
  card.append(el('img', 'quote-card-icon', {
    src: `${window.hlx?.codeBasePath || ''}/blocks/quotes/quote-icon.svg`,
    alt: 'Quote Icon',
    width: '16',
    height: '14',
  }));
  const eyebrow = el('div', 'quote-card-eyebrow');
  const text = el('div', 'quote-card-text');
  if (texts.length > 1) {
    eyebrow.append(texts[0]);
    text.append(...texts.slice(1));
  } else text.append(...texts);
  card.append(eyebrow, text);
  return card;
}

export default function decorate(block) {
  if (block.querySelector(':scope > .quotes-box')) return;
  const box = el('div', 'quotes-box', { 'data-aos': 'fade-in', 'data-aos-duration': '200' });
  const inner = el('div', 'quotes-inner');
  const heading = el('div', 'quotes-heading', { 'data-aos': 'fade-up', 'data-aos-delay': '200' });
  const cards = [];
  [...block.children].forEach((row) => {
    const nodes = rowNodes(row).filter((n) => n.textContent.trim());
    if (!nodes.length) return;
    if (!cards.length && nodes.every(isHeading)) {
      heading.append(...nodes);
      return;
    }
    cards.push(buildCard(nodes));
  });
  const grid = el('div', 'quotes-grid');
  const split = Math.ceil(cards.length / 2);
  [cards.slice(0, split), cards.slice(split)].forEach((group, c) => {
    if (!group.length) return;
    const col = el('div', `quotes-col quotes-col-${c ? 'second' : 'first'}`);
    group.forEach((card, i) => {
      // first column starts left, second starts right; each alternates
      const end = (i % 2 === 1) !== (c === 1);
      const wrap = el('div', `quotes-wrap${end ? ' quotes-wrap-end' : ''}`, {
        'data-aos': 'fade-up',
        'data-aos-delay': String(i * 150),
      });
      wrap.append(card);
      col.append(wrap);
    });
    grid.append(col);
  });
  if (heading.children.length) inner.append(heading);
  inner.append(grid);
  box.append(el('div', 'quotes-glow'), inner);
  block.replaceChildren(box);

  import('../../scripts/aos.js')
    .then((m) => m.default(block))
    .catch(() => {});
}
