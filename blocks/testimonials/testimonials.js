/**
 * testimonials — TestimonialSection: a centred title over testimonial cards (company logo,
 * quote, avatar + author): three columns from 1024 px, two from 768 px; below 768 px one card
 * at a time with progress indicators that advance on their own.
 * Source: stardust/current/pages/adobe-expertise-adobe-journey-optimizer.html (also lavacon,
 * lets-talk). Decode tier: template-slotted head + reconstructive cards.
 *
 * Authoring rows (classified by content, never by index):
 *   - title row: the heading
 *   - card rows (any number): logo picture, quote <p>, avatar picture, author <p>
 *     (pictures in order: logo, avatar; text <p>s in order: quote, author)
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
const DWELL = 5000;

function rotate(block, cards, bars) {
  if (cards.length < 2) return;
  const mq = window.matchMedia('(width < 768px)');
  let i = 0;
  let timer;
  const show = (n) => {
    i = n;
    cards.forEach((c, k) => c.classList.toggle('is-active', k === i));
    bars.forEach((b, k) => b.classList.toggle('is-active', k === i));
  };
  const tick = () => {
    clearTimeout(timer);
    if (!mq.matches) return;
    timer = setTimeout(() => { show((i + 1) % cards.length); tick(); }, DWELL);
  };
  bars.forEach((b, k) => b.addEventListener('click', () => { show(k); tick(); }));
  mq.addEventListener('change', tick);
  tick();
}

// Variant `progress` (lets-talk): the live TestimonialSection interval — every 100 ms the
// active indicator's bar grows 2.5 % and at 100 % the next card shows (4 s per card, all
// widths; the CSS shows the rail below 768 px). Starts on window load, as live starts it
// after hydration.
function rotateProgress(cards, bars) {
  if (cards.length < 2) return;
  let i = 0;
  let progress = 0;
  const render = () => {
    cards.forEach((c, k) => c.classList.toggle('is-active', k === i));
    bars.forEach((b, k) => {
      b.classList.toggle('is-active', k === i);
      b.querySelector('.testimonials-bar').style.width = k === i ? `${progress}%` : '0';
    });
  };
  const go = (n) => {
    i = (n + cards.length) % cards.length;
    progress = 0;
    render();
  };
  bars.forEach((b, k) => b.addEventListener('click', () => go(k)));
  const tick = () => {
    progress += 2.5;
    if (progress >= 100) go(i + 1);
    else render();
  };
  const start = () => setInterval(tick, 100);
  if (document.readyState === 'complete') start();
  else window.addEventListener('load', start, { once: true });
  render();
}

export default function decorate(block) {
  if (block.querySelector(':scope > .testimonials-inner')) return;
  const inner = el('div', 'testimonials-inner');
  const title = el('div', 'testimonials-title');
  const grid = el('div', 'testimonials-grid');
  const dots = el('div', 'testimonials-dots');
  const cards = [];
  [...block.children].forEach((row) => {
    const nodes = rowNodes(row);
    if (!nodes.length) return;
    if (nodes.every(isHeading)) {
      title.append(...nodes);
      return;
    }
    const pics = nodes.filter((n) => media(n) && !n.textContent.trim());
    const texts = nodes.filter((n) => !pics.includes(n) && n.textContent.trim());
    const card = el('div', `testimonials-card${cards.length ? '' : ' is-active'}`);
    const logo = el('div', 'testimonials-logo');
    if (pics.length > 1 || (pics.length === 1 && texts.length < 2)) logo.append(pics[0]);
    const quote = el('div', 'testimonials-quote');
    if (texts[0]) quote.append(texts[0]);
    const author = el('div', 'testimonials-author');
    const avatarPic = pics.length > 1 ? pics[1] : (texts.length >= 2 && pics[0]);
    if (avatarPic) {
      const av = el('div', 'testimonials-avatar');
      av.append(avatarPic);
      author.append(av);
    }
    texts.slice(1).forEach((t) => author.append(t));
    card.append(logo, quote, author);
    grid.append(card);
    cards.push(card);
  });
  const bars = cards.map((c, k) => {
    const d = el('button', `testimonials-dot${k ? '' : ' is-active'}`, {
      type: 'button', 'aria-label': `Show testimonial ${k + 1}`,
    });
    d.append(el('span', 'testimonials-bar'));
    dots.append(d);
    return d;
  });
  if (title.children.length) inner.append(title);
  inner.append(grid, dots);
  block.replaceChildren(inner);
  if (block.classList.contains('progress')) rotateProgress(cards, bars);
  else rotate(block, cards, bars);
}
