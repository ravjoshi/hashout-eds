/**
 * gallery — Gallery (live EDS page "Real Lighthouse Scores"): a centred head (title + lede),
 * a large video thumbnail with a round play control that swaps in the video, then a two-column
 * grid of bordered image cards (one column below 768 px).
 * Source: stardust/current/pages/adobe-expertise-aem-edge-delivery-services.html.
 * Decode tier: template-slotted head + reconstructive cards.
 *
 * Authoring rows (classified by content, never by index):
 *   - head row: the heading and its lede <p>(s) (no picture)
 *   - video row: the thumbnail picture + a link to the video file
 *   - image rows (any number): one picture each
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

function playVideo(card, href) {
  const video = el('video', 'gallery-video', {
    src: href, controls: '', autoplay: '', playsinline: '',
  });
  card.querySelector('.gallery-thumb')?.replaceWith(video);
  card.querySelector('.gallery-play-wrap')?.remove();
  video.play().catch(() => {});
}

export default function decorate(block) {
  if (block.querySelector(':scope > .gallery-inner')) return;
  const inner = el('div', 'gallery-inner');
  const header = el('div', 'gallery-header');
  const heading = el('div', 'gallery-heading');
  const body = el('div', 'gallery-body');
  const feature = el('div', 'gallery-feature');
  const grid = el('div', 'gallery-grid');
  [...block.children].forEach((row) => {
    const nodes = rowNodes(row);
    if (!nodes.length) return;
    const pic = nodes.find((n) => media(n) && !n.textContent.trim());
    if (!pic) {
      nodes.forEach((n) => (isHeading(n) ? heading : body).append(n));
      return;
    }
    const link = nodes.find((n) => n !== pic && n.querySelector('a[href]'));
    const card = el('div', 'gallery-card');
    const thumb = el('div', 'gallery-thumb');
    thumb.append(pic);
    card.append(thumb);
    if (link && !feature.children.length) {
      const a = link.querySelector('a');
      const { href } = a;
      link.classList.add('gallery-video-link');
      const wrap = el('div', 'gallery-play-wrap');
      const btn = el('button', 'gallery-play', { type: 'button', 'aria-label': 'Play video' });
      btn.innerHTML = '<img src="/blocks/gallery/play-button.svg" alt="Play" width="33" height="36">';
      btn.addEventListener('click', () => playVideo(card, href));
      wrap.append(btn);
      card.append(el('div', 'gallery-shade', { 'aria-hidden': 'true' }), wrap, link);
      feature.append(card);
    } else grid.append(card);
  });
  if (heading.children.length) header.append(heading);
  if (body.children.length) header.append(body);
  if (header.children.length) inner.append(header);
  if (feature.children.length) inner.append(feature);
  if (grid.children.length) inner.append(grid);
  block.replaceChildren(inner);
}
