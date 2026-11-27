/**
 * camp-footer — campaign chrome footer (live CampaignFooter): the event name in large type
 * beside a white "where to find us" card (label / value rows), over a base row with the
 * Hashout + partner logos, the certification badges, the policy links and the social icons.
 * Campaign pages switch the site footer off through their metadata and author this block last.
 * Source: stardust/prototypes/campaign-lavacon-2026-proposed.html (footer.camp-footer).
 * Decode tier: template-slotted.
 *
 * Authoring rows (classified by content, never by index):
 *   - title: text <p>s carrying bold (gradient) words — the event name lines
 *   - card title: a text row without bold
 *   - details (any number): two cells, label | value
 *   - logos: pictures, one of them linked (home)
 *   - badges: pictures without links
 *   - legal: the policy link list (<ul>) + linked social icon pictures
 */

function el(tag, className, attrs = {}) {
  const n = document.createElement(tag);
  if (className) n.className = className;
  Object.entries(attrs).forEach(([k, v]) => n.setAttribute(k, v));
  return n;
}

function wrap(node, className) {
  const w = el('div', className);
  w.append(node);
  return w;
}

function cellNodes(cell) {
  const kids = [...cell.children];
  if (kids.length) return kids;
  if (!cell.textContent.trim()) return [];
  // HARNESS-ONLY fallback (EW5): wrap the existing text nodes, never copy them
  const p = document.createElement('p');
  p.append(...cell.childNodes);
  return [p];
}

const media = (n) => (n.matches('picture, img') ? n : n.querySelector('picture, img'));

export default function decorate(block) {
  if (block.querySelector(':scope > .camp-footer-top')) return;
  const title = el('div', 'camp-footer-title');
  const card = el('div', 'camp-footer-card');
  const cardTitle = el('div', 'camp-footer-card-title');
  const list = el('div', 'camp-footer-list');
  const logos = el('div', 'camp-footer-logos');
  const certs = el('div', 'camp-footer-certs');
  const legal = el('div', 'camp-footer-legal');
  const social = el('div', 'camp-footer-social');

  [...block.children].forEach((row) => {
    const cells = [...row.children].map(cellNodes).filter((c) => c.length);
    const nodes = cells.flat();
    if (!nodes.length) return;
    const pics = nodes.filter((n) => media(n) && !n.textContent.trim());
    if (nodes.some((n) => n.matches('ul, ol'))) {
      nodes.forEach((n) => {
        if (n.matches('ul, ol')) {
          n.classList.add('camp-footer-policies');
          legal.prepend(n);
        } else social.append(wrap(n, 'camp-footer-icon'));
      });
    } else if (pics.length === nodes.length) {
      const target = nodes.some((n) => n.querySelector('a')) ? logos : certs;
      nodes.forEach((n) => target.append(wrap(n, 'camp-footer-pic')));
    } else if (cells.length === 2) {
      const r = el('div', 'camp-footer-row');
      r.append(el('div', 'camp-footer-label'), el('div', 'camp-footer-value'));
      r.firstChild.append(...cells[0]);
      r.lastChild.append(...cells[1]);
      list.append(r);
    } else if (nodes.some((n) => n.querySelector('strong, b'))) {
      title.append(...nodes);
    } else {
      cardTitle.append(...nodes);
    }
  });

  if (cardTitle.children.length) card.append(cardTitle);
  card.append(list);
  const top = el('div', 'camp-footer-top');
  top.append(title, card);
  const brand = el('div', 'camp-footer-brand');
  brand.append(logos, certs);
  if (social.children.length) legal.append(social);
  const base = el('div', 'camp-footer-base');
  base.append(brand, legal);
  block.replaceChildren(top, base);
}
