/**
 * cta-card — CTA link cards ("Let's Talk" / "Explore Careers"): each card an image, a kicker,
 * a title with a gradient highlight and a round arrow button; the whole card is the link
 * (EW6); hover glow. Schema: stardust/eds-schema/index.json. Decode tier: reconstructive.
 *
 * Authoring: one row per card — picture, kicker <p>, a heading holding the card link (wrap
 * the highlighted words in <strong>). Cards sit two-up from 768 px.
 */

const ARROW = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" fill="none" '
  + 'aria-hidden="true"><circle cx="24" cy="24" r="24" fill="#161616"></circle><path d="M15.3623 '
  + '23.4632C14.7228 23.4632 14.2044 23.9816 14.2044 24.6211C14.2044 25.2606 14.7228 25.779 '
  + '15.3623 25.779V23.4632ZM34.2193 25.4399C34.6715 24.9877 34.6715 24.2545 34.2193 23.8023L26.8504 '
  + '16.4335C26.3982 15.9813 25.6651 15.9813 25.2129 16.4335C24.7607 16.8857 24.7607 17.6188 25.2129 '
  + '18.071L31.763 24.6211L25.2129 31.1712C24.7607 31.6234 24.7607 32.3565 25.2129 32.8087C25.6651 '
  + '33.2609 26.3982 33.2609 26.8504 32.8087L34.2193 25.4399ZM15.3623 24.6211V25.779H33.4005V24.6211'
  + 'V23.4632H15.3623V24.6211Z" fill="white"></path></svg>';

function el(tag, className, attrs = {}) {
  const n = document.createElement(tag);
  if (className) n.className = className;
  Object.entries(attrs).forEach(([k, v]) => n.setAttribute(k, v));
  return n;
}

function wrap(node, className, attrs) {
  const w = el('div', className, attrs);
  w.append(node);
  return w;
}

function rowNodes(row) {
  const out = [];
  [...row.children].forEach((cell) => {
    let kids = [...cell.children];
    if (kids.length === 1 && kids[0].tagName === 'P' && kids[0].querySelector('picture, img')
        && kids[0].textContent.trim()) {
      kids = [...kids[0].childNodes].filter((n) => n.nodeType === 1);
    }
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

// Presentation refinement only (EW2): the live title's text sits in span.rich-default; the
// heading keeps its tag, its index and its text — the wrapper does not depend on the span.
function richDefault(heading) {
  [...heading.childNodes].forEach((n) => {
    if (n.nodeType !== 3 || !n.textContent.trim()) return;
    const span = document.createElement('span');
    span.className = 'rich-default';
    n.replaceWith(span);
    span.append(n);
  });
}

export default function decorate(block) {
  const rows = [...block.children];
  if (!rows.length) return;
  const fade = el('div', 'cta-card-fade', { 'data-aos': 'fade-in', 'data-aos-duration': '600' });
  const grid = el('div', 'cta-card-grid');
  let i = 0;
  rows.forEach((row) => {
    const nodes = rowNodes(row);
    if (!nodes.length) return;
    const link = nodes.map((n) => (n.matches('a') ? n : n.querySelector('a'))).find(Boolean);
    const cell = el('div', '', { 'data-aos': 'fade-up', 'data-aos-delay': String(200 + 150 * i) });
    i += 1;
    const card = el(link ? 'a' : 'div', 'cta-card-item glow-card');
    if (link) card.setAttribute('href', link.getAttribute('href'));
    const glow = el('div', 'glow-card-glow', { 'aria-hidden': 'true' });
    glow.append(el('span'), el('span'), el('span'));
    const body = el('div', 'cta-card-body');
    const text = el('div', 'cta-card-text');
    nodes.forEach((n) => {
      const m = media(n);
      if (m && !n.textContent.trim()) body.append(wrap(m, 'cta-card-img'));
      else if (n.matches('h1, h2, h3, h4, h5, h6')) {
        text.append(wrap(n, 'cta-card-title', { 'data-aos': 'fade-up', 'data-aos-duration': '400' }));
      } else text.append(wrap(n, 'cta-card-kicker'));
    });
    if (link) link.replaceWith(...link.childNodes);
    nodes.filter((n) => n.matches('h1, h2, h3, h4, h5, h6')).forEach(richDefault);
    const icon = el('div', 'cta-card-icon');
    const pos = el('div');
    const round = el('span', 'btn-round', { 'aria-hidden': 'true' });
    round.innerHTML = `<span>${ARROW}</span>`;
    pos.append(round);
    icon.append(pos);
    text.append(icon);
    body.append(text);
    card.append(glow, body);
    cell.append(card);
    grid.append(cell);
  });
  fade.append(grid);
  block.replaceChildren(fade);

  import('../../scripts/aos.js')
    .then((m) => m.default(block))
    .catch(() => {});
}
