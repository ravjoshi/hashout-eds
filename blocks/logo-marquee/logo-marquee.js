/**
 * logo-marquee — client logo strip scrolling right-to-left in an endless loop (live
 * ClientLogos): translateX(-50% - 1rem), 24 s below 768 px, 38.667 s from 768 px (60 px/s
 * over the 2320 px set), paused on hover. Schema: stardust/eds-schema/index.json (section 2).
 * Decode tier: reconstructive (one card per authored picture).
 *
 * Authoring: any number of logo pictures (with alt), in one cell or one per row.
 * The loop's second half is a presentational clone (aria-hidden, alt="", stripped, EW4).
 */

function stripInstrumentation(el) {
  el.querySelectorAll('[data-prose-index], [data-image-index]').forEach((n) => {
    n.removeAttribute('data-prose-index');
    n.removeAttribute('data-image-index');
  });
  el.removeAttribute('data-prose-index');
  el.removeAttribute('data-image-index');
  return el;
}

function div(className, attrs = {}) {
  const n = document.createElement('div');
  n.className = className;
  Object.entries(attrs).forEach(([k, v]) => n.setAttribute(k, v));
  return n;
}

export default function decorate(block) {
  const pics = [...block.querySelectorAll('picture, img')]
    .filter((n) => !(n.tagName === 'IMG' && n.closest('picture')));
  if (!pics.length) return;
  const leftovers = [...block.querySelectorAll('h1, h2, h3, h4, h5, h6, p, ul, ol')]
    .filter((n) => n.textContent.trim() && !n.querySelector('picture, img'));

  const inner = div('logo-marquee-inner', { 'data-aos': 'fade-in', 'data-aos-duration': '600' });
  const frame = div('logo-marquee-frame');
  const container = div('logo-marquee-container');
  const viewport = div('logo-marquee-viewport', { 'aria-label': 'Client logos scrolling horizontal' });
  const track = div('logo-marquee-track');
  const cards = pics.map((pic) => {
    const card = div('logo-marquee-card');
    card.append(pic);
    return card;
  });
  track.append(...cards);
  cards.forEach((card) => {
    const clone = stripInstrumentation(card.cloneNode(true));
    clone.setAttribute('aria-hidden', 'true');
    clone.querySelectorAll('img').forEach((img) => img.setAttribute('alt', ''));
    track.append(clone);
  });
  viewport.append(track);
  container.append(viewport);
  frame.append(container);
  if (leftovers.length) {
    const head = div('logo-marquee-head');
    head.append(...leftovers);
    inner.append(head);
  }
  inner.append(frame);
  block.replaceChildren(inner);

  import('../../scripts/aos.js')
    .then((m) => m.default(block))
    .catch(() => {});
}
