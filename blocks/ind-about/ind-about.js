/**
 * ind-about — industry intro (live IndustryAboutUs + ClientBannerImageGallery): a partner logo,
 * then the gradient-keyword title, the copy and the CTA beside a client-logo gallery that
 * scrolls in an endless loop at 60 px/s — vertical from 1024 px, horizontal below — paused on
 * hover. Schema: stardust/eds-schema/industries-bfsi.json (ind-about-wrap). Decode tier:
 * template-slotted text + reconstructive gallery (one card per authored picture).
 *
 * Authoring rows (classified by content, never by index):
 *   - logo row: one picture (the first single-picture row)
 *   - text row: the <h2> (keyword in <strong>), the copy <p>(s), the CTA link (<strong><a>)
 *   - gallery row: the client logo pictures (two or more, with alt)
 * The loop's repeats are presentational clones (aria-hidden, alt="", stripped, EW4).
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

function stripInstrumentation(node) {
  node.querySelectorAll('[data-prose-index], [data-image-index]').forEach((n) => {
    n.removeAttribute('data-prose-index');
    n.removeAttribute('data-image-index');
  });
  node.removeAttribute('data-prose-index');
  node.removeAttribute('data-image-index');
  return node;
}

const ARROW = '<svg xmlns="http://www.w3.org/2000/svg" width="19" height="18" viewBox="0 0 19 18" '
  + 'fill="none" aria-hidden="true"><path d="M1.72193 7.44719C1.08245 7.45083 0.566993 7.97218 '
  + '0.57063 8.61166C0.574267 9.25114 1.09562 9.7666 1.7351 9.76296L1.72193 7.44719ZM17.8487 '
  + '9.33216C18.2983 8.8774 18.2942 8.14427 17.8394 7.69466L10.4287 0.367833C9.974 -0.0817766 '
  + '9.24086 -0.0776072 8.79125 0.377148C8.34164 0.831902 8.34581 1.56503 8.80057 2.01465L15.3878 '
  + '8.52738L8.87508 15.1146C8.42547 15.5694 8.42964 16.3025 8.88439 16.7521C9.33915 17.2017 '
  + '10.0723 17.1976 10.5219 16.7428L17.8487 9.33216ZM1.72852 8.60507L1.7351 9.76296L17.0319 '
  + '9.67595L17.0253 8.51807L17.0187 7.36018L1.72193 7.44719L1.72852 8.60507Z" fill="white">'
  + '</path></svg>';

function decorateCta(p) {
  const a = p.querySelector('a');
  if (!a || a.classList.contains('btn-primary')) return;
  a.classList.add('btn-primary');
  const glow = el('span', 'btn-primary-glow', { 'aria-hidden': 'true' });
  glow.append(el('span'), el('span'), el('span'));
  const label = el('span', 'btn-primary-label');
  const inner = el('span');
  inner.append(...a.childNodes);
  label.append(inner);
  label.insertAdjacentHTML('beforeend', `<span>${ARROW}</span>`);
  a.append(glow, label);
}

const media = (n) => (n.matches('picture, img') ? n : n.querySelector('picture, img'));
const isPictureOnly = (n) => media(n) && !n.textContent.trim();
const isHeading = (n) => n.matches('h1, h2, h3, h4, h5, h6');

function clone(card, mobile) {
  const c = stripInstrumentation(card.cloneNode(true));
  c.setAttribute('aria-hidden', 'true');
  if (mobile) c.classList.add('ind-gallery-card-m');
  c.querySelectorAll('img').forEach((img) => img.setAttribute('alt', ''));
  return c;
}

function buildGallery(pics) {
  const gallery = el('div', 'ind-gallery');
  const container = el('div', 'ind-gallery-container');
  const viewport = el('div', 'ind-gallery-viewport');
  const track = el('div', 'ind-gallery-track');
  const cards = pics.map((pic) => {
    const card = el('div', 'ind-gallery-card');
    card.append(pic);
    return card;
  });
  track.style.setProperty('--logo-count', String(cards.length));
  track.append(...cards);
  // live repeats the list until the track outruns its viewport: x2 for the loop from 768 px,
  // x4 below (the second pair only renders below 768 px)
  cards.forEach((c) => track.append(clone(c, false)));
  [0, 1].forEach(() => cards.forEach((c) => track.append(clone(c, true))));
  const label = () => viewport.setAttribute(
    'aria-label',
    `Client logos scrolling ${window.innerWidth >= 1024 ? 'vertical' : 'horizontal'}`,
  );
  label();
  window.addEventListener('resize', label);
  viewport.append(track);
  container.append(
    el('div', 'ind-gallery-bg', { 'aria-hidden': 'true' }),
    el('div', 'ind-gallery-overlay', { 'aria-hidden': 'true' }),
    viewport,
  );
  gallery.append(container);
  return gallery;
}

export default function decorate(block) {
  if (block.querySelector(':scope > .ind-about-inner')) return;
  const inner = el('div', 'ind-about-inner', { 'data-aos': 'fade-in', 'data-aos-duration': '200' });
  const logo = el('div', 'ind-about-logo', { 'data-aos': 'fade-up', 'data-aos-delay': '200' });
  const row = el('div', 'ind-about-row');
  const text = el('div', 'ind-about-text', { 'data-aos': 'fade-up', 'data-aos-delay': '400' });
  const title = el('div', 'ind-about-title');
  const desc = el('div', 'ind-about-desc');
  const cta = el('div', 'ind-about-cta');
  const galleryCol = el('div', 'ind-about-gallery', { 'data-aos': 'fade-up', 'data-aos-delay': '600' });
  const pics = [];
  [...block.children].forEach((r) => {
    const nodes = rowNodes(r);
    if (!nodes.length) return;
    if (nodes.every(isPictureOnly)) {
      if (nodes.length === 1 && !logo.children.length && !pics.length) logo.append(nodes[0]);
      else pics.push(...nodes);
      return;
    }
    nodes.forEach((n) => {
      if (isPictureOnly(n)) pics.push(n);
      else if (isHeading(n)) {
        // presentation refinement (EW2): the live title's content sits in one span; the
        // heading keeps its tag and its nodes (moved, never re-typed)
        if (!n.querySelector(':scope > span:only-child')) {
          const span = document.createElement('span');
          span.append(...n.childNodes);
          n.append(span);
        }
        title.append(n);
      } else if (n.querySelector('a')) {
        decorateCta(n);
        cta.append(n);
      } else if (n.textContent.trim()) desc.append(n);
    });
  });
  text.append(title, desc);
  if (cta.children.length) text.append(cta);
  row.append(text);
  if (pics.length) {
    galleryCol.append(buildGallery(pics));
    row.append(galleryCol);
  }
  if (logo.children.length) inner.append(logo);
  inner.append(row);
  block.replaceChildren(inner);

  import('../../scripts/aos.js')
    .then((m) => m.default(block))
    .catch(() => {});
}
