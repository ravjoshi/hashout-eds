/**
 * listing-banner — the listing's closing banner (live CardListingBanner): a light-blue band
 * with three looping gradient glows behind a large centred heading. The recommended-articles
 * rail under the heading is the `blog-rail (listing)` block of the same section (D-06).
 * Schema: stardust/prototypes/insights-proposed.html (.listing-banner). Decode tier:
 * template-slotted.
 *
 * Authoring rows (classified by content): the heading (h1/h2), optionally followed by <p>(s).
 * The live SearchBar is authored hidden on the source (class "hidden") and is not delivered.
 *
 * Motion (restoreAtDelivery, stardust/replica/progress.json): the glow layers loop their
 * opacity over 3 s (listing-glow-1..3); still under prefers-reduced-motion.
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

export default function decorate(block) {
  if (block.querySelector(':scope > .listing-banner-content')) return;
  const glow = el('div', 'listing-banner-glow', { 'aria-hidden': 'true' });
  glow.append(el('span'), el('span'), el('span'));
  const content = el('div', 'listing-banner-content');
  const title = el('div', 'listing-banner-title');
  const text = el('div', 'listing-banner-text');
  [...block.children].forEach((row) => {
    rowNodes(row).forEach((n) => {
      if (n.matches('h1, h2, h3, h4, h5, h6')) title.append(n);
      else text.append(n);
    });
  });
  content.append(title);
  if (text.children.length) content.append(text);
  block.replaceChildren(glow, content);
}
