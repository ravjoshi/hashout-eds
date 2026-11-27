/**
 * contact-cards — light-blue cards in a 1 / 2 / 3-column grid (live ContactSection): a
 * title (gradient text) over an address or tagline, and optional detail lines (phone,
 * email link) at the bottom. Variant `highlight` (about, ContactSection v2): solid blue
 * title, the text stacked under it at every width. Schema: stardust/eds-schema/about.json
 * (section contact-cards). Decode tier: reconstructive (one card per authored row).
 *
 * Authoring: one row per card — the heading (h3), the address / tagline <p>, then any
 * detail <p>s (a phone line, an email link).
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

function buildCard(nodes, index) {
  const card = el('div', 'contact-card', {
    'data-aos': 'fade-up',
    'data-aos-delay': String(index * 100),
    'data-aos-duration': '600',
  });
  const top = el('div', 'contact-card-top');
  const title = el('div', 'contact-card-title');
  const address = el('div', 'contact-card-address');
  const details = el('div', 'contact-card-details');
  const heading = nodes.find((n) => n.matches('h1, h2, h3, h4, h5, h6'));
  const rest = nodes.filter((n) => n !== heading && n.textContent.trim());
  if (heading) title.append(heading);
  const [first, ...lines] = rest;
  if (first) address.append(first);
  lines.forEach((n) => details.append(n));
  top.append(title, address);
  card.append(top);
  if (details.children.length) card.append(details);
  return card;
}

export default function decorate(block) {
  if (block.querySelector(':scope > .contact-cards-grid')) return;
  const grid = el('div', 'contact-cards-grid');
  let count = 0;
  [...block.children].forEach((row) => {
    const nodes = rowNodes(row);
    if (!nodes.length) return;
    grid.append(buildCard(nodes, count));
    count += 1;
  });
  block.replaceChildren(grid);

  import('../../scripts/aos.js')
    .then((m) => m.default(block))
    .catch(() => {});
}
