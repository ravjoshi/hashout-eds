/**
 * pg-hero — the program hero (live HeroBanner V4): a full-bleed rounded background image,
 * the <h1> on the left, the lede and CTAs on the right (stacked below 1024 px).
 * Schema: stardust/eds-schema/adobe-expertise-aem-sites.json (section 1).
 * Decode tier: template-slotted.
 *
 * Authoring rows (classified by content, never by index):
 *   - background row: one picture (the banner background)
 *   - head row: the <h1>, the lede <p>, CTA links (primary in <strong>, outline in <em>)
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

function decorateCta(p) {
  const a = p.querySelector('a');
  if (!a || a.classList.contains('btn-primary')) return;
  a.classList.add('btn-primary', 'pg-hero-cta');
  if (a.closest('em')) a.classList.add('pg-hero-cta-secondary');
  const glow = el('span', 'btn-primary-glow', { 'aria-hidden': 'true' });
  glow.append(el('span'), el('span'), el('span'));
  const label = el('span', 'btn-primary-label');
  const inner = el('span');
  inner.append(...a.childNodes);
  label.append(inner);
  a.append(glow, label);
}

export default function decorate(block) {
  if (block.querySelector(':scope > .pg-hero-inner')) return;
  const nodes = [...block.children].flatMap(rowNodes);
  const bg = el('div', 'pg-hero-bg');
  const inner = el('div', 'pg-hero-inner');
  const grid = el('div', 'pg-hero-grid');
  const titleCol = el('div', 'pg-hero-title-col');
  const descCol = el('div', 'pg-hero-desc-col');
  const desc = el('div', 'pg-hero-desc', { 'data-aos': 'fade-up', 'data-aos-delay': '300' });
  const ctas = el('div', 'pg-hero-ctas', { 'data-aos': 'fade-up', 'data-aos-delay': '400' });
  nodes.forEach((n) => {
    if (n.matches('h1, h2, h3, h4, h5, h6')) {
      const t = el('div', 'pg-hero-title', { 'data-aos': 'fade-up', 'data-aos-delay': '200' });
      t.append(n);
      titleCol.append(t);
    } else if (media(n) && !n.textContent.trim()) {
      if (!bg.children.length) bg.append(n);
    } else if (n.querySelector('a')) {
      decorateCta(n);
      ctas.append(n);
    } else if (n.textContent.trim()) {
      desc.append(n);
    }
  });
  if (desc.children.length) descCol.append(desc);
  if (ctas.children.length) descCol.append(ctas);
  grid.append(titleCol, descCol);
  inner.append(grid);
  block.replaceChildren(...(bg.children.length ? [bg] : []), inner);
  const img = bg.querySelector('img');
  if (img) {
    img.loading = 'eager';
    img.setAttribute('fetchpriority', 'high');
  }

  import('../../scripts/aos.js')
    .then((m) => m.default(block))
    .catch(() => {});
}
