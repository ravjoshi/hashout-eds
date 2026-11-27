/**
 * car-gallery — video gallery (live Gallery): a heading over one framed video thumbnail with
 * a round play control; a click on the card opens a fixed overlay with the autoplaying video
 * and a close control. Schema: stardust/eds-schema/careers.json (section car-gallery).
 * Decode tier: template-slotted.
 *
 * Authoring rows (classified by content, never by index):
 *   - heading row: the h2 (<strong> = the bold phrase)
 *   - media row: the thumbnail picture and a link to the mp4
 *
 * @ew-exempt video-url — the mp4 link is read as the overlay's video source; its <p> stays
 *   in the block (visually hidden) so authors can still edit the URL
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

const VIDEO = /\.(mp4|webm|mov)(\?|#|$)/i;
const CLOSE_SVG = '<svg fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">'
  + '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" '
  + 'd="M6 18L18 6M6 6l12 12"></path></svg>';

function openModal(body, src) {
  if (body.querySelector('.car-gallery-modal')) return;
  const modal = el('div', 'car-gallery-modal');
  const box = el('div', 'car-gallery-modal-box');
  const close = el('button', 'car-gallery-modal-close', { type: 'button', 'aria-label': 'Close modal' });
  close.innerHTML = CLOSE_SVG;
  const scroll = el('div', 'car-gallery-modal-scroll');
  const video = el('video', 'car-gallery-modal-video', { controls: '', autoplay: '' });
  video.src = src;
  scroll.append(video);
  box.append(close, scroll);
  modal.append(box);
  close.addEventListener('click', (e) => {
    e.stopPropagation();
    modal.remove();
  });
  body.append(modal);
}

export default function decorate(block) {
  if (block.querySelector(':scope > .car-gallery-header')) return;
  const header = el('div', 'car-gallery-header');
  const heading = el('div', 'car-gallery-heading', {
    'data-aos': 'fade-up', 'data-aos-delay': '0', 'data-aos-duration': '600',
  });
  const body = el('div', 'car-gallery-body', {
    'data-aos': 'fade-up', 'data-aos-delay': '100', 'data-aos-duration': '600',
  });
  const card = el('div', 'car-gallery-card');
  const thumb = el('div', 'car-gallery-thumb');
  const source = el('div', 'car-gallery-source');
  let src = '';
  [...block.children].forEach((row) => {
    rowNodes(row).forEach((n) => {
      const a = n.matches('a') ? n : n.querySelector('a');
      if (a && VIDEO.test(a.getAttribute('href') || '') && !src) {
        src = a.getAttribute('href');
        source.append(n);
      } else if (n.matches('picture, img') || n.querySelector('picture, img')) thumb.append(n);
      else if (n.textContent.trim()) heading.append(n);
    });
  });
  header.append(heading);
  const shade = el('div', 'car-gallery-shade');
  const playWrap = el('div', 'car-gallery-play-wrap');
  const play = el('button', 'car-gallery-play', { type: 'button', 'aria-label': 'Play video' });
  const icon = el('span', 'car-gallery-play-icon');
  icon.append(el('img', '', {
    src: `${window.hlx?.codeBasePath || ''}/blocks/car-gallery/play-button.svg`,
    alt: 'Play',
    width: '33',
    height: '39',
    loading: 'lazy',
  }));
  play.append(icon);
  playWrap.append(play);
  card.append(thumb, shade, playWrap);
  if (source.children.length) card.append(source);
  if (src) card.addEventListener('click', () => openModal(body, src));
  body.append(card);
  block.replaceChildren(header, body);

  import('../../scripts/aos.js')
    .then((m) => m.default(block))
    .catch(() => {});
}
