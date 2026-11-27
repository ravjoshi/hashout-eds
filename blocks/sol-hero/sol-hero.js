/**
 * sol-hero — solution hero (live HeroBanner V2): a viewport-tall light band with the banner
 * artwork anchored bottom-right, the page title and description centred over it.
 * Schema: stardust/eds-schema/what-we-do-web-experience.json (hero). Decode tier: template-slotted.
 *
 * Authoring rows (classified by content, never by index):
 *   - background row: picture(s) only — first = mobile background, second = desktop (>= 768)
 *   - text row: the heading, then the description <p>(s)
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

export default function decorate(block) {
  if (block.querySelector(':scope > .sol-hero-text')) return;
  const nodes = [...block.children].flatMap(rowNodes);
  const bg = el('div', 'sol-hero-bg', { 'aria-hidden': 'true' });
  const glow = el('div', 'sol-hero-glow');
  const text = el('div', 'sol-hero-text');
  const title = el('div', 'sol-hero-title', { 'data-aos': 'fade-up', 'data-aos-delay': '200' });
  const desc = el('div', 'sol-hero-desc', { 'data-aos': 'fade-up', 'data-aos-delay': '300' });
  const pics = [];
  nodes.forEach((n) => {
    if (media(n) && !n.textContent.trim()) pics.push(n);
    else if (n.matches('h1, h2, h3, h4, h5, h6')) title.append(n);
    else if (n.textContent.trim()) desc.append(n);
  });
  pics.forEach((pic, i) => {
    const mobile = i === 0 && pics.length > 1;
    const w = el('div', mobile ? 'sol-hero-bg-mobile' : 'sol-hero-bg-desktop');
    w.append(pic);
    bg.append(w);
    const img = media(pic);
    if (img) {
      img.loading = 'eager';
      if (!mobile) img.setAttribute('fetchpriority', 'high');
    }
  });
  if (title.children.length) text.append(title);
  if (desc.children.length) text.append(desc);
  block.replaceChildren(...(pics.length ? [bg] : []), glow, text);

  import('../../scripts/aos.js')
    .then((m) => m.default(block))
    .catch(() => {});
}
