/**
 * impact — testimonial carousel (live CarouselSlider + RecommendationCard): a centred title
 * over a stage of recommendation cards; the centre card is flanked by the previous / next
 * cards (scale .9, translateX(+-(100% + 3rem)), transition all .5s); arrows and dots move the
 * centre card. No autoplay (none observed on the live page).
 * Schema: stardust/eds-schema/adobe-expertise-aem-sites.json (section 7).
 * Decode tier: template-slotted head + reconstructive cards.
 *
 * Authoring rows (classified by content, never by index):
 *   - title row: the heading
 *   - card rows (any number): photo picture, company logo picture, quote <p>, avatar
 *     picture, name <p>, role <p>, CTA link (<strong><a>) — one cell or several
 *     (pictures in order: photo, logo, avatar; text <p>s in order: quote, name, role)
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
const isHeading = (n) => n.matches('h1, h2, h3, h4, h5, h6');

function buildCard(nodes) {
  const pics = nodes.filter((n) => media(n) && !n.textContent.trim());
  const ctas = nodes.filter((n) => !pics.includes(n) && n.querySelector('a'));
  const texts = nodes.filter((n) => !pics.includes(n) && !ctas.includes(n)
    && n.textContent.trim());
  const [photo, logo, avatar] = pics;
  const [quote, name, ...roles] = texts;
  const card = el('div', 'rec-card');
  const mediaBox = el('div', 'rec-card-media');
  const image = el('div', 'rec-card-image');
  if (photo) image.append(photo);
  mediaBox.append(image);
  const content = el('div', 'rec-card-content');
  const main = el('div', 'rec-card-main');
  const logoBox = el('div', 'rec-card-logo');
  if (logo) logoBox.append(logo);
  const quoteBox = el('div', 'rec-card-quote');
  if (quote) quoteBox.append(quote);
  const user = el('div', 'rec-card-user');
  const av = el('div', 'rec-card-avatar');
  if (avatar) av.append(avatar);
  const who = el('div', 'rec-card-name');
  if (name) who.append(name);
  if (roles.length) {
    const role = el('div', 'rec-card-role');
    role.append(...roles);
    who.append(role);
  }
  user.append(av, who);
  main.append(logoBox, quoteBox, user);
  content.append(main);
  if (ctas.length) {
    const cta = el('div', 'rec-card-cta');
    ctas.forEach((p) => {
      decorateCta(p);
      cta.append(p);
    });
    content.append(cta);
  }
  card.append(mediaBox, content);
  return card;
}

function startCarousel(slider, items, dots) {
  const n = items.length;
  let current = 0;
  const render = () => {
    items.forEach((item, i) => {
      const offset = (i - current + n) % n;
      item.classList.toggle('is-center', offset === 0);
      item.classList.toggle('is-right', offset === 1);
      item.classList.toggle('is-left', offset === n - 1 && n > 2);
      item.classList.toggle('is-hidden', offset > 1 && offset < n - 1);
      item.inert = offset !== 0;
    });
    dots.forEach((dot, i) => {
      dot.classList.toggle('is-active', i === current);
      dot.setAttribute('aria-current', String(i === current));
    });
  };
  const go = (i) => {
    current = (i + n) % n;
    render();
  };
  slider.querySelector('.impact-arrow-right').addEventListener('click', () => go(current + 1));
  slider.querySelector('.impact-arrow-left').addEventListener('click', () => go(current - 1));
  dots.forEach((dot, i) => dot.addEventListener('click', () => go(i)));
  render();
}

function arrow(side, label) {
  const b = el('button', `impact-arrow impact-arrow-${side}`, { type: 'button', 'aria-label': label });
  b.append(el('img', '', {
    src: `${window.hlx?.codeBasePath || ''}/blocks/impact/carousel-${side}.svg`,
    alt: label,
    width: '56',
    height: '56',
  }));
  return b;
}

export default function decorate(block) {
  if (block.classList.contains('cases')) {
    // case-study variant (program siblings): its own composition, see decorateCases below
    // eslint-disable-next-line no-use-before-define
    decorateCases(block);
    return;
  }
  if (block.querySelector(':scope > .impact-slider')) return;
  const title = el('div', 'impact-title');
  const slider = el('div', 'impact-slider');
  const track = el('div', 'impact-track');
  const items = [];
  [...block.children].forEach((row) => {
    const nodes = rowNodes(row);
    if (!nodes.length) return;
    if (!items.length && !title.children.length && nodes.every((n) => isHeading(n))) {
      title.append(...nodes);
      return;
    }
    const item = el('div', 'impact-item');
    item.append(buildCard(nodes));
    items.push(item);
  });
  track.append(...items);
  slider.append(track);
  const dots = el('div', 'impact-dots');
  const parts = [];
  if (title.children.length) parts.push(title);
  parts.push(slider);
  if (items.length > 1) {
    slider.append(arrow('left', 'Previous'), arrow('right', 'Next'));
    items.forEach((_, i) => {
      dots.append(el('button', 'impact-dot', { type: 'button', 'aria-label': `Slide ${i + 1}` }));
    });
    parts.push(dots);
  } else if (items.length) items[0].classList.add('is-center');
  block.replaceChildren(...parts);
  if (items.length > 1) startCarousel(slider, items, [...dots.children]);
}

/**
 * impact `cases` variant — case-study carousel (live CarouselSlider fixedWidthCard, program
 * siblings): full-width dark slides that cross-fade; each slide holds the case (dimmed
 * background photo, title, lede, stat values pinned to the bottom) and a light quote card
 * (photo, client logo, quote, avatar + name / role, CTA) with prev / next arrows on its edges
 * and indicators below. No autoplay (none observed on the live pages).
 *
 * Authoring rows: one row per slide, two cells (classified by content):
 *   - case cell: optional background picture, the title heading, the lede <p>, then stat
 *     pairs (value heading + label <p>)
 *   - quote cell: pictures (photo, logo, avatar — or logo, avatar when the photo is absent),
 *     quote <p>, name <p>, role <p>, CTA link (<strong><a>)
 */

const CASE_ARROW = '<svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">'
  + '<path d="M3 8h10M9 4l4 4-4 4" stroke="currentColor" stroke-width="1.5" '
  + 'stroke-linecap="round" stroke-linejoin="round"/></svg>';

function cellNodes(cell) {
  if (!cell) return [];
  const kids = [...cell.children];
  if (kids.length) return kids;
  if (!cell.textContent.trim()) return [];
  // HARNESS-ONLY fallback (EW5): wrap the existing text nodes, never copy them
  const p = document.createElement('p');
  p.append(...cell.childNodes);
  return [p];
}

function caseSide(nodes) {
  const side = el('div', 'impact-case-main');
  const intro = el('div', 'impact-case-intro');
  const stats = el('div', 'impact-case-stats');
  const bg = el('div', 'impact-case-bg');
  let stat = null;
  let titled = false;
  nodes.forEach((n) => {
    if (media(n) && !n.textContent.trim()) {
      bg.append(n);
    } else if (isHeading(n) && !titled) {
      titled = true;
      intro.append(n);
    } else if (isHeading(n)) {
      stat = el('div', 'impact-case-stat');
      stat.append(n);
      stats.append(stat);
    } else if (stat) stat.append(n);
    else intro.append(n);
  });
  side.append(intro);
  if (stats.children.length) side.append(stats);
  return { side, bg };
}

function quoteSide(nodes) {
  const pics = nodes.filter((n) => media(n) && !n.textContent.trim());
  const texts = nodes.filter((n) => !pics.includes(n) && n.textContent.trim());
  const [photo, logo, avatar] = pics.length >= 3 ? pics : [null, ...pics];
  const card = el('div', 'impact-case-card');
  const photoBox = el('div', 'impact-case-photo');
  if (photo) photoBox.append(photo);
  const body = el('div', 'impact-case-body');
  const logoBox = el('div', 'impact-case-logo');
  if (logo) logoBox.append(logo);
  const cta = texts.find((n) => n.querySelector('a'));
  const [quote, name, ...roles] = texts.filter((n) => n !== cta);
  const quoteBox = el('div', 'impact-case-quote');
  if (quote) quoteBox.append(quote);
  const user = el('div', 'impact-case-user');
  const av = el('div', 'impact-case-avatar');
  if (avatar) av.append(avatar);
  const who = el('div', 'impact-case-who');
  if (name) {
    name.classList.add('impact-case-name');
    who.append(name);
  }
  roles.forEach((r) => {
    r.classList.add('impact-case-role');
    who.append(r);
  });
  user.append(av, who);
  body.append(logoBox, quoteBox, user);
  if (cta) {
    const a = cta.querySelector('a');
    a.classList.add('impact-case-cta');
    a.insertAdjacentHTML('beforeend', CASE_ARROW);
    cta.classList.add('impact-case-cta-wrap');
    body.append(cta);
  }
  card.append(photoBox, body);
  return card;
}

function decorateCases(block) {
  if (block.querySelector(':scope > .impact-cases-slider')) return;
  const slider = el('div', 'impact-cases-slider');
  const slides = [];
  [...block.children].forEach((row) => {
    const cells = [...row.children];
    const caseNodes = cellNodes(cells[0]);
    const quoteNodes = cellNodes(cells[1]);
    if (!caseNodes.length && !quoteNodes.length) return;
    const slide = el('div', `impact-cases-slide${slides.length ? '' : ' is-active'}`);
    const frame = el('div', 'impact-cases-frame');
    const { side, bg } = caseSide(caseNodes);
    bg.append(el('div', 'impact-case-shade', { 'aria-hidden': 'true' }));
    const content = el('div', 'impact-cases-content');
    const right = el('div', 'impact-case-right');
    right.append(quoteSide(quoteNodes));
    content.append(side, right);
    frame.append(bg, content);
    slide.append(frame);
    slider.append(slide);
    slides.push({ slide, right });
  });
  let current = 0;
  const dotsAll = [];
  const show = (i) => {
    current = (i + slides.length) % slides.length;
    slides.forEach(({ slide }, k) => {
      slide.classList.toggle('is-active', k === current);
      slide.setAttribute('aria-hidden', k === current ? 'false' : 'true');
    });
    dotsAll.forEach((dots) => dots.forEach((d, k) => d.classList.toggle('is-active', k === current)));
  };
  slides.forEach(({ right }) => {
    const card = right.querySelector('.impact-case-card');
    if (slides.length > 1) {
      const prev = el('button', 'impact-case-arrow impact-case-prev', { type: 'button', 'aria-label': 'Previous' });
      prev.innerHTML = '<img src="/blocks/impact/carousel-left.svg" alt="" width="48" height="49">';
      const next = el('button', 'impact-case-arrow impact-case-next', { type: 'button', 'aria-label': 'Next' });
      next.innerHTML = '<img src="/blocks/impact/carousel-right.svg" alt="" width="48" height="49">';
      prev.addEventListener('click', () => show(current - 1));
      next.addEventListener('click', () => show(current + 1));
      card.prepend(prev, next);
    }
    const dotsBox = el('div', 'impact-case-dots');
    const dots = slides.map((s, k) => {
      const d = el('button', `impact-case-dot${k ? '' : ' is-active'}`, {
        type: 'button', 'aria-label': `Go to slide ${k + 1}`,
      });
      d.addEventListener('click', () => show(k));
      dotsBox.append(d);
      return d;
    });
    dotsAll.push(dots);
    // a single case shows no indicators (live: none rendered for one slide)
    if (slides.length > 1) right.append(dotsBox);
  });
  show(0);
  block.replaceChildren(slider);
}
