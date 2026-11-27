/**
 * car-hero — careers hero (live HeroBanner V2): a viewport-tall light band with the banner
 * artwork anchored bottom-right, the page title and description centred over it.
 * Schema: stardust/eds-schema/careers.json (car-hero). Decode tier: template-slotted.
 *
 * Variant `v3` (live HeroBanner V3, industries): blue-glass backdrop and rotating-gradient glow
 * (decorative, block folder); the picture-only row is the logo circle above the title; a
 * link-only paragraph is the primary CTA under the title.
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
  a.classList.remove('button', 'primary', 'secondary');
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

const isCta = (n) => {
  const a = n.querySelector('a');
  return !!a && a.textContent.trim() === n.textContent.trim();
};

const media = (n) => (n.matches('picture, img') ? n : n.querySelector('picture, img'));

export default function decorate(block) {
  if (block.querySelector(':scope > .car-hero-text')) return;
  const nodes = [...block.children].flatMap(rowNodes);
  const bg = el('div', 'car-hero-bg', { 'aria-hidden': 'true' });
  const glow = el('div', 'car-hero-glow');
  const text = el('div', 'car-hero-text');
  const title = el('div', 'car-hero-title', { 'data-aos': 'fade-up', 'data-aos-delay': '200' });
  const desc = el('div', 'car-hero-desc', { 'data-aos': 'fade-up', 'data-aos-delay': '300' });
  const v3 = block.classList.contains('v3');
  const circle = el('div', 'car-hero-circle', { 'data-aos': 'fade-up' });
  const ctas = el('div', 'car-hero-cta');
  const pics = [];
  nodes.forEach((n) => {
    if (media(n) && !n.textContent.trim()) {
      if (v3) circle.append(n);
      else pics.push(n);
    } else if (n.matches('h1, h2, h3, h4, h5, h6')) title.append(n);
    else if (n.matches('p') && isCta(n)) {
      decorateCta(n);
      ctas.append(n);
    } else if (n.textContent.trim()) desc.append(n);
  });
  pics.forEach((pic, i) => {
    const mobile = i === 0 && pics.length > 1;
    const w = el('div', mobile ? 'car-hero-bg-mobile' : 'car-hero-bg-desktop');
    w.append(pic);
    bg.append(w);
    const img = media(pic);
    if (img) {
      img.loading = 'eager';
      if (!mobile) img.setAttribute('fetchpriority', 'high');
    }
  });
  if (circle.children.length) text.append(circle);
  if (title.children.length) text.append(title);
  if (desc.children.length) text.append(desc);
  if (ctas.children.length) text.append(ctas);
  block.replaceChildren(...(pics.length ? [bg] : []), glow, text);

  import('../../scripts/aos.js')
    .then((m) => m.default(block))
    .catch(() => {});
}
