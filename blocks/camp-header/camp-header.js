/**
 * camp-header — campaign chrome bar (live Campaigneader): the Hashout logo (home link) on the
 * left and the partner logo on the right; transparent over the hero, white with a hairline
 * border once the page scrolls. Campaign pages switch the site header and footer off through
 * their metadata (`nav` / `footer` pointing at an empty path) and author this block first.
 * Source: stardust/prototypes/campaign-lavacon-2026-proposed.html (header.camp-header).
 * Decode tier: template-slotted.
 *
 * Authoring rows (classified by content, never by index):
 *   - brand: the paragraph holding the home link (a linked logo picture)
 *   - partner: every other paragraph (partner logo picture), hidden below 768 px
 */

function el(tag, className, attrs = {}) {
  const n = document.createElement(tag);
  if (className) n.className = className;
  Object.entries(attrs).forEach(([k, v]) => n.setAttribute(k, v));
  return n;
}

function blockNodes(block) {
  const out = [];
  [...block.children].forEach((row) => {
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
  });
  return out;
}

export default function decorate(block) {
  if (block.querySelector(':scope > .camp-header-bar')) return;
  const nodes = blockNodes(block);
  const bar = el('div', 'camp-header-bar');
  const brand = el('div', 'camp-header-brand');
  const partner = el('div', 'camp-header-partner');
  nodes.forEach((n) => {
    const link = n.matches('a') ? n : n.querySelector('a');
    if (link && !brand.children.length) {
      if (!link.textContent.trim()) link.setAttribute('aria-label', 'Home');
      brand.append(n);
    } else partner.append(n);
  });
  bar.append(brand, partner);
  block.replaceChildren(bar);

  const onScroll = () => block.classList.toggle('is-scrolled', window.scrollY > 0);
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
}
