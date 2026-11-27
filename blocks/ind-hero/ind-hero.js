/**
 * ind-hero — industry video banner (live VideoBanner): a rounded full-height stage with a
 * background video (autoplay, muted, loop, playsinline), the three-layer gradient glow
 * (videoBannerGradientV1-3, 3 s ease-in-out loops) and the title + lede at the bottom
 * (left below 768 px, centred above). Schema: stardust/eds-schema/industries-bfsi.json
 * (section 1). Decode tier: template-slotted.
 *
 * Authoring rows (classified by content, never by index):
 *   - video row: a link to the mp4 (A-6: the source media CDN URL, hotlinked)
 *   - text row: the <h1>, then the lede <p>(s)
 *
 * @ew-exempt video-url — the video row's link is read as the <video> source; its <p> stays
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

function videoLink(n) {
  const a = n.matches('a') ? n : n.querySelector('a');
  return a && VIDEO.test(a.getAttribute('href') || '') ? a : null;
}

export default function decorate(block) {
  if (block.querySelector(':scope > .ind-hero-stage')) return;
  const stage = el('div', 'ind-hero-stage');
  const media = el('div', 'ind-hero-video');
  const source = el('div', 'ind-hero-source');
  const glow = el('div', 'ind-hero-glow', { 'aria-hidden': 'true' });
  ['v1', 'v2', 'v3'].forEach((v) => glow.append(el('div', `ind-hero-glow-layer ind-hero-glow-${v}`)));
  const content = el('div', 'ind-hero-content');
  const container = el('div', 'ind-hero-container');
  let src = '';
  [...block.children].forEach((row) => {
    rowNodes(row).forEach((n) => {
      const link = videoLink(n);
      if (link && !src) {
        src = link.getAttribute('href');
        source.append(n);
      } else if (n.querySelector('picture, img') && !n.textContent.trim()) {
        // a poster picture, when authored, sits behind the video
        media.append(n);
      } else if (n.textContent.trim()) container.append(n);
    });
  });
  if (src) {
    const video = el('video', 'ind-hero-media', { playsinline: '', preload: 'auto' });
    video.muted = true;
    video.autoplay = true;
    video.loop = true;
    video.setAttribute('muted', '');
    video.setAttribute('autoplay', '');
    video.setAttribute('loop', '');
    video.append(el('source', '', { src, type: 'video/mp4' }));
    media.append(video);
    const play = () => video.play().catch(() => {});
    if (video.readyState >= 2) play();
    else video.addEventListener('canplay', play, { once: true });
  }
  content.append(container);
  stage.append(media, glow, content);
  if (source.children.length) stage.append(source);
  block.replaceChildren(stage);
}
