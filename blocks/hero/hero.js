/**
 * hero — the home banner with feature cards (live BannerWithFeatureCards): headline, lede and
 * CTAs on the left, a rotating stage of feature cards on the right (one card at a time,
 * auto-advance every 10 s as a setTimeout chain, paused while the pointer is over the stage,
 * dots select a card). Schema: stardust/eds-schema/index.json (section 1).
 * Decode tier: template-slotted head + reconstructive card rows.
 *
 * Authoring rows (classified by content, never by index):
 *   - background row: picture(s) only — first = mobile background, second = desktop (>= 768)
 *   - head row: the <h1> (wrap the gradient line in <strong>), the lede <p>, CTA links
 *     (primary in <strong>, outline in <em>)
 *   - card rows (any number): media picture, logo picture, card text <p>
 *
 * @variants cell 2: video (default none) — the card's media is a video thumbnail (play button)
 * @ew-exempt metadata — the variant cell is never displayed
 */

const PERIOD = 10000;
const VARIANTS = ['video'];

function el(tag, className, attrs = {}) {
  const n = document.createElement(tag);
  if (className) n.className = className;
  Object.entries(attrs).forEach(([k, v]) => n.setAttribute(k, v));
  return n;
}

function wrapNode(node, className, attrs) {
  const w = el('div', className, attrs);
  if (node) w.append(node);
  return w;
}

function cellNodes(cell) {
  let kids = [...cell.children];
  if (kids.length === 1 && kids[0].tagName === 'P' && kids[0].children.length
      && kids[0].querySelector('picture, img')) {
    kids = [...kids[0].childNodes].map((n) => {
      if (n.nodeType === 1) return n;
      if (n.textContent.trim()) {
        // HARNESS-ONLY fallback (EW5): wrap the existing text node, never copy it
        const p = document.createElement('p');
        p.append(n);
        return p;
      }
      return null;
    }).filter(Boolean);
  }
  if (!kids.length && cell.textContent.trim()) {
    // HARNESS-ONLY fallback (EW5): a lone unwrapped text cell
    const p = document.createElement('p');
    p.append(...cell.childNodes);
    kids = [p];
  }
  return kids;
}

const media = (n) => (n.matches('picture, img') ? n : n.querySelector('picture, img'));
const isText = (n) => !media(n) && n.textContent.trim() !== '';
const word = (n) => n.textContent.trim().toLowerCase();

function decorateCta(p) {
  const a = p.querySelector('a');
  if (!a) return;
  const outline = !!a.closest('em') || a.classList.contains('secondary');
  a.classList.add('btn-primary');
  if (outline) a.classList.add('btn-primary-outline');
  const glow = el('span', 'btn-primary-glow', { 'aria-hidden': 'true' });
  glow.append(el('span'), el('span'), el('span'));
  const label = el('span', 'btn-primary-label');
  const inner = el('span');
  inner.append(...a.childNodes);
  label.append(inner);
  a.append(glow, label);
}

function playButton() {
  const b = el('button', 'hero-play', { type: 'button', 'aria-label': 'Play video' });
  const img = el('img', '', {
    src: `${window.hlx?.codeBasePath || ''}/blocks/hero/play-button.svg`,
    alt: '',
    width: '30',
    height: '33',
  });
  b.append(img);
  return b;
}

function startRotation(stage, cards, dots) {
  let index = 0;
  let timer = null;
  let remaining = PERIOD;
  let started = 0;
  let hover = false;
  const render = () => {
    cards.forEach((c, i) => {
      c.classList.toggle('is-active', i === index);
      c.setAttribute('aria-hidden', String(i !== index));
    });
    dots.forEach((d, i) => {
      d.classList.toggle('is-active', i === index);
      d.setAttribute('aria-current', String(i === index));
    });
  };
  const schedule = () => {
    clearTimeout(timer);
    if (hover || cards.length < 2) return;
    started = performance.now();
    timer = setTimeout(() => {
      index = (index + 1) % cards.length;
      remaining = PERIOD;
      render();
      schedule();
    }, remaining);
  };
  stage.addEventListener('pointerenter', () => {
    hover = true;
    clearTimeout(timer);
    remaining = Math.max(0, remaining - (performance.now() - started));
  });
  stage.addEventListener('pointerleave', () => {
    hover = false;
    schedule();
  });
  dots.forEach((d, i) => d.addEventListener('click', () => {
    index = i;
    remaining = PERIOD;
    render();
    schedule();
  }));
  render();
  schedule();
}

export default function decorate(block) {
  const rows = [...block.children];
  if (!rows.length) return;

  let bgNodes = [];
  let head = null;
  const cardsData = [];
  rows.forEach((row) => {
    const cells = [...row.children];
    const nodes = cells.flatMap((c) => cellNodes(c));
    if (nodes.some((n) => n.matches('h1, h2, h3, h4, h5, h6'))) {
      head = head || nodes;
      return;
    }
    const pics = nodes.filter((n) => media(n));
    const texts = nodes.filter((n) => isText(n));
    const variant = texts.filter((n) => VARIANTS.includes(word(n)));
    const copy = texts.filter((n) => !variant.includes(n));
    if (pics.length && !copy.length && !cardsData.length && !bgNodes.length) {
      bgNodes = pics;
    } else if (pics.length || copy.length) {
      cardsData.push({
        pics,
        copy,
        video: variant.length > 0,
        rest: nodes.filter((n) => !pics.includes(n) && !texts.includes(n)),
      });
    }
  });

  const hero = el('div', 'hero-inner');
  if (bgNodes.length) {
    const bg = el('div', 'hero-bg');
    bgNodes.forEach((n, i) => {
      const pic = media(n);
      const w = wrapNode(pic, i === 0 && bgNodes.length > 1 ? 'hero-bg-mobile' : 'hero-bg-desktop');
      bg.append(w);
    });
    hero.append(bg);
  }

  const grid = el('div', 'hero-grid');
  const content = el('div', 'hero-content');
  const aos = window.matchMedia('(min-width: 768px)').matches;
  const aosAttrs = (delay) => (aos ? { 'data-aos': 'fade-up', 'data-aos-delay': delay } : {});
  if (head) {
    const heading = head.find((n) => n.matches('h1, h2, h3, h4, h5, h6'));
    const ctas = head.filter((n) => n.querySelector('a') && n !== heading);
    const ledes = head.filter((n) => n !== heading && !ctas.includes(n));
    if (heading) content.append(wrapNode(heading, 'hero-title', aosAttrs('100')));
    if (ledes.length) {
      const d = el('div', 'hero-desc', aosAttrs('200'));
      d.append(...ledes);
      content.append(d);
    }
    if (ctas.length) {
      const c = el('div', 'hero-ctas', aosAttrs('300'));
      ctas.forEach((p) => {
        decorateCta(p);
        c.append(p);
      });
      content.append(c);
    }
  }
  grid.append(content);

  if (cardsData.length) {
    const stage = el('div', 'hero-stage', {
      'data-aos': 'fade-up',
      'data-aos-delay': '200',
      role: 'region',
      'aria-label': 'Feature cards',
    });
    const swipe = el('div', 'hero-swipe');
    const dots = el('div', 'hero-dots');
    const cards = cardsData.map((data, i) => {
      const card = el('div', 'hero-card', {
        role: 'group',
        'aria-label': `${i + 1} of ${cardsData.length}`,
      });
      const mediaBox = el('div', 'hero-media');
      if (data.pics[0]) mediaBox.append(media(data.pics[0]));
      if (data.video) mediaBox.append(playButton());
      const body = el('div', 'hero-body');
      if (data.pics[1]) body.append(wrapNode(media(data.pics[1]), 'hero-logo'));
      const text = el('div', 'hero-text');
      text.append(...data.copy, ...data.rest);
      body.append(text);
      card.append(mediaBox, body);
      swipe.append(card);
      const dot = el('button', '', { type: 'button', 'aria-label': `Show card ${i + 1}` });
      dots.append(dot);
      return card;
    });
    stage.append(swipe, dots);
    grid.append(stage);
    startRotation(stage, cards, [...dots.children]);
  }
  hero.append(grid);
  block.replaceChildren(hero);

  import('../../scripts/aos.js')
    .then((m) => m.default(block))
    .catch(() => {});
}
