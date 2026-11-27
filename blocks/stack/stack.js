/**
 * stack — pinned card stack (live StackCards, GSAP ScrollTrigger pinDuration 3): a title over
 * an image (left) and a deck of white cards (right). The section (>= 768 px) or the right
 * panel (< 768 px) pins for 3 x innerHeight; card 0 rests in place, card i (1..n-1) travels
 * from innerHeight + 100 to -((i - mid) * 36) over its slice of the pin; a background blob
 * rotates (18 s linear). Schema: stardust/eds-schema/industries-bfsi.json (section-2).
 * Decode tier: template-slotted head + image, reconstructive cards.
 *
 * Authoring rows (classified by content, never by index):
 *   - title row: the section heading (a row holding only a heading)
 *   - image row: one picture (a row holding only a picture, before any card)
 *   - card rows (any number): icon picture, card title (<h3>), copy <p>(s)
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
const isPictureOnly = (n) => media(n) && !n.textContent.trim();
const isHeading = (n) => n.matches('h1, h2, h3, h4, h5, h6');

const PIN_DURATION = 3;

function unpin(node) {
  Object.assign(node.style, {
    position: '', top: '', left: '', width: '', zIndex: '',
  });
}

// GSAP pin: static before the start, position:fixed top 0 while pinned, then left at the end
// of its spacer (the spacer grows by the pin distance)
function pin(spacer, node, vh) {
  unpin(node);
  spacer.style.height = '';
  const r = spacer.getBoundingClientRect();
  const top = r.top + window.scrollY;
  const dist = PIN_DURATION * vh;
  spacer.style.height = `${node.offsetHeight + dist}px`;
  const y = window.scrollY;
  if (y > top && y <= top + dist) {
    Object.assign(node.style, {
      position: 'fixed', top: '0px', left: `${r.left}px`, width: `${r.width}px`,
    });
  } else if (y > top + dist) {
    Object.assign(node.style, { position: 'relative', top: `${dist}px` });
  }
  return top;
}

function animate(root, pinEl, pinM, panel, cards) {
  const n = cards.length;
  if (!n) return;
  const mid = (n - 1) / 2;
  const rest = cards.map((_, i) => -((i - mid) * 36));
  const mq = window.matchMedia('(max-width: 767px)');
  let raf = 0;
  const update = () => {
    raf = 0;
    const vh = window.innerHeight;
    const [spacer, node] = mq.matches ? [pinM, panel] : [root, pinEl];
    const [os, oe] = mq.matches ? [root, pinEl] : [pinM, panel];
    unpin(oe);
    os.style.height = '';
    const top = pin(spacer, node, vh);
    const step = n > 1 ? PIN_DURATION / (n - 1) : 0;
    cards.forEach((card, i) => {
      let y = rest[i];
      if (i > 0) {
        const start = top + (i - 1) * step * vh;
        const end = top + i * step * vh;
        const p = Math.min(1, Math.max(0, (window.scrollY - start) / (end - start)));
        y = (vh + 100) + (rest[i] - (vh + 100)) * p;
      }
      card.style.transform = `translate(0px, ${y}px)`;
      card.style.zIndex = String(n + i);
    });
  };
  const schedule = () => {
    if (!raf) raf = requestAnimationFrame(update);
  };
  update();
  window.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', schedule);
  window.addEventListener('load', schedule);
  root.querySelectorAll('img').forEach((img) => {
    if (!img.complete) img.addEventListener('load', schedule, { once: true });
  });
  // the section is hidden until it loads: re-measure when the pinned content gets its size
  if ('ResizeObserver' in window) new ResizeObserver(schedule).observe(pinEl);
}

export default function decorate(block) {
  if (block.querySelector(':scope > .stack-root')) return;
  const root = el('div', 'stack-root');
  const pinEl = el('div', 'stack-pin');
  const section = el('div', 'stack-section');
  const title = el('div', 'stack-title', { 'data-aos': 'fade-up', 'data-aos-delay': '200' });
  const layout = el('div', 'stack-layout');
  const blob = el('div', 'stack-blob', { 'aria-hidden': 'true' });
  const left = el('div', 'stack-left', { 'data-aos': 'fade-up', 'data-aos-delay': '400' });
  const image = el('div', 'stack-image');
  const pinM = el('div', 'stack-pin-m');
  const panel = el('div', 'stack-right');
  const deck = el('div', 'stack-cards');
  const cards = [];
  [...block.children].forEach((row) => {
    const nodes = rowNodes(row);
    if (!nodes.length) return;
    if (!title.children.length && !cards.length && nodes.every(isHeading)) {
      title.append(...nodes);
      return;
    }
    if (!image.children.length && !cards.length && nodes.length === 1 && isPictureOnly(nodes[0])) {
      image.append(nodes[0]);
      return;
    }
    const card = el('div', 'stack-card');
    const icon = el('div', 'stack-card-icon');
    const head = el('div', 'stack-card-title');
    const text = el('div', 'stack-card-text');
    nodes.forEach((n) => {
      if (isPictureOnly(n) && !icon.children.length) icon.append(n);
      else if (isHeading(n) && !head.children.length) head.append(n);
      else text.append(n);
    });
    card.append(icon, head, text);
    cards.push(card);
  });
  image.append(el('div', 'stack-image-glow', { 'aria-hidden': 'true' }));
  left.append(image);
  deck.append(...cards);
  panel.append(deck);
  pinM.append(panel, el('div', 'stack-spacer-m', { 'aria-hidden': 'true' }));
  layout.append(blob, left, pinM);
  if (title.children.length) section.append(title);
  section.append(layout);
  pinEl.append(section);
  root.append(pinEl, el('div', 'stack-spacer', { 'aria-hidden': 'true' }));
  block.replaceChildren(root);

  animate(root, pinEl, pinM, panel, cards);
  import('../../scripts/aos.js')
    .then((m) => m.default(block))
    .catch(() => {});
}
