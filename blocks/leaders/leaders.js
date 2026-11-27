/**
 * leaders — leadership grid (live LeadershipPlatform): a heading over profile cards; each
 * card is a link (LinkedIn) with a square portrait on a light-blue tile, the name and the
 * role. 1 column, 2 from 420 px, 3 from 768 px. Schema: stardust/eds-schema/about.json
 * (section leaders). Decode tier: template-slotted head + reconstructive cards.
 *
 * Authoring rows (classified by content, never by index):
 *   - head row: the heading (h2)
 *   - card rows: the portrait picture, the name <p> (linked to the profile), the role <p>
 * EW6: the name's link gives the card its href and is unwrapped inside the card <a>.
 */

function el(tag, className, attrs = {}) {
  const n = document.createElement(tag);
  if (className) n.className = className;
  Object.entries(attrs).forEach(([k, v]) => n.setAttribute(k, v));
  return n;
}

function wrapNode(node, className) {
  const w = el('div', className);
  w.append(node);
  return w;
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

function isExternal(href) {
  try {
    return new URL(href, window.location.href).origin !== window.location.origin;
  } catch (e) {
    return false;
  }
}

function buildCard(nodes, index) {
  const link = nodes.map((n) => (n.matches('a') ? n : n.querySelector('a'))).find(Boolean);
  const href = link ? link.getAttribute('href') : '';
  const card = el(href ? 'a' : 'div', 'leader-card', {
    'data-aos': 'fade-up',
    'data-aos-delay': String(index * 50),
  });
  if (href) {
    card.setAttribute('href', href);
    if (isExternal(href)) {
      card.setAttribute('target', '_blank');
      card.setAttribute('rel', 'noopener noreferrer');
    }
  }
  const media = el('div', 'leader-card-media');
  const body = el('div', 'leader-card-body');
  const texts = [];
  nodes.forEach((n) => {
    if (n.querySelector('picture, img') || n.matches('picture, img')) media.append(n);
    else if (n.textContent.trim()) texts.push(n);
  });
  if (link && link.closest('p, h3, h4')) link.replaceWith(...link.childNodes);
  const [name, ...roles] = texts;
  if (name) body.append(wrapNode(name, 'leader-card-title'));
  if (roles.length) {
    const role = el('div', 'leader-card-role');
    role.append(...roles);
    body.append(role);
  }
  card.append(media, body);
  return card;
}

export default function decorate(block) {
  if (block.querySelector(':scope > .leaders-inner')) return;
  const inner = el('div', 'leaders-inner');
  const grid = el('div', 'leaders-grid');
  let head = null;
  let count = 0;
  [...block.children].forEach((row) => {
    const nodes = rowNodes(row);
    if (!nodes.length) return;
    const hasPic = nodes.some((n) => n.matches('picture, img') || n.querySelector('picture, img'));
    if (!hasPic && nodes.some((n) => n.matches('h1, h2, h3, h4, h5, h6'))) {
      head = el('div', 'leaders-heading', { 'data-aos': 'fade-up', 'data-aos-duration': '600' });
      head.append(...nodes);
      return;
    }
    grid.append(buildCard(nodes, count));
    count += 1;
  });
  if (head) inner.append(head);
  inner.append(grid);
  block.replaceChildren(inner);

  import('../../scripts/aos.js')
    .then((m) => m.default(block))
    .catch(() => {});
}
