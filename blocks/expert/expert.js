/**
 * expert — expert connect (live ExpertConnect): a gradient glass box with the expert's
 * greyscale portrait on the left and a white card on the right holding the heading lines, an
 * email field and the CTA. Schema: stardust/eds-schema/adobe-expertise-aem-sites.json
 * (section 11). Decode tier: template-slotted.
 *
 * Authoring rows (classified by content, never by index):
 *   - portrait row: one picture
 *   - heading row: the heading line(s), optional body <p>(s)
 *   - form row: the email field placeholder <p>, then the CTA link (<strong><a>)
 *
 * @ew-exempt placeholder — the form row's plain <p> is read into the email field's
 *   placeholder (the live input carries the text as its placeholder, not as body copy)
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

function decorateCta(p, extra = 'expert-cta') {
  const a = p.querySelector('a');
  if (!a || a.classList.contains('btn-primary')) return;
  a.classList.add('btn-primary', extra);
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

/**
 * `speaks` variant — live OurExpert ("Our Expert Speaks", what-we-do pages): a centred heading
 * over a bordered white card, the expert's portrait on a framed backdrop beside the company
 * logo, the quote, the name / role and the CTA. Template-slotted.
 * Rows (classified by content): heading row; pictures in order = portrait, logo; text <p>s in
 * order = quote, name, role; the CTA link (<strong><a>). `body-title`: the title is authored as
 * a <p> (live <h2><p>…</p></h2>), read from the text before the portrait.
 */
function decorateSpeaks(block) {
  if (block.querySelector(':scope > .expert-speaks-card')) return;
  const heading = el('div', 'expert-speaks-heading', {
    'data-aos': 'fade-up',
    'data-aos-duration': '200',
  });
  const nodes = [...block.children].flatMap(rowNodes);
  const pics = [];
  const texts = [];
  const ctas = [];
  // `body-title` (live <h2><p>title</p></h2>): the text <p> before the portrait is the title
  const bodyTitle = block.classList.contains('body-title');
  nodes.forEach((n) => {
    if (isHeading(n)) heading.append(n);
    else if (bodyTitle && !pics.length && !n.querySelector('a') && n.textContent.trim()) {
      heading.append(n);
    } else if (media(n) && !n.textContent.trim()) pics.push(n);
    else if (n.querySelector('a')) ctas.push(n);
    else if (n.textContent.trim()) texts.push(n);
  });
  const [portrait, logo] = pics;
  const [quote, name, ...roles] = texts;
  const slot = (cls, ...kids) => {
    const d = el('div', cls);
    d.append(...kids.filter(Boolean));
    return d;
  };
  const mediaBox = slot('expert-speaks-media', portrait);
  const person = slot('expert-speaks-person', slot('expert-speaks-name', name));
  if (roles.length) person.append(slot('expert-speaks-role', ...roles));
  ctas.forEach((p) => decorateCta(p, 'expert-speaks-btn'));
  const foot = slot('expert-speaks-foot', person, slot('expert-speaks-cta', ...ctas));
  const body = slot(
    'expert-speaks-body',
    slot('expert-speaks-logo', logo),
    slot('expert-speaks-quote', quote),
    foot,
  );
  const card = slot('expert-speaks-card', slot('expert-speaks-row', mediaBox, body));
  block.replaceChildren(...(heading.children.length ? [heading] : []), card);

  import('../../scripts/aos.js')
    .then((m) => m.default(block))
    .catch(() => {});
}

/**
 * `reveal` variant (with `speaks`, industry pages) — live useTextHighlight on the quote: its
 * characters go from opacity .2 to 1 (stagger .02, duration .8) as the scroll runs from
 * "top 80%" to "bottom 30%", scrub 1.5 s (power3.out). The quote's own text nodes are split
 * in place (splitText) and wrapped in spans — never re-typed.
 */
function splitChars(p) {
  const chars = [];
  const walker = document.createTreeWalker(p, NodeFilter.SHOW_TEXT);
  const texts = [];
  while (walker.nextNode()) texts.push(walker.currentNode);
  texts.forEach((t) => {
    let node = t;
    while (node && node.data.length) {
      const run = node.data.match(/^(\s+|\S+)/)[0].length;
      const rest = run < node.data.length ? node.splitText(run) : null;
      if (node.data.trim()) {
        const word = el('span', 'expert-reveal-word');
        node.replaceWith(word);
        word.append(node);
        let c = node;
        while (c && c.data.length) {
          const len = String.fromCodePoint(c.data.codePointAt(0)).length;
          const next = len < c.data.length ? c.splitText(len) : null;
          const s = el('span', 'expert-reveal-char');
          c.replaceWith(s);
          s.append(c);
          chars.push(s);
          c = next;
        }
      }
      node = rest;
    }
  });
  return chars;
}

function charReveal(p) {
  const chars = splitChars(p);
  if (!chars.length) return;
  const total = 0.8 + 0.02 * (chars.length - 1);
  const paint = (progress) => {
    const t = progress * total;
    chars.forEach((s, i) => {
      const k = Math.min(1, Math.max(0, (t - 0.02 * i) / 0.8));
      s.style.opacity = String(Math.round((0.2 + 0.8 * k) * 10000) / 10000);
    });
  };
  const target = () => {
    const vh = window.innerHeight;
    const r = p.getBoundingClientRect();
    const top = r.top + window.scrollY;
    const start = top - 0.8 * vh;
    const end = top + r.height - 0.3 * vh;
    return Math.min(1, Math.max(0, (window.scrollY - start) / (end - start)));
  };
  let cur = 0;
  let from = 0;
  let to = 0;
  let t0 = 0;
  let raf = 0;
  const tick = (now) => {
    const k = Math.min(1, (now - t0) / 1500);
    cur = from + (to - from) * (1 - (1 - k) ** 3);
    paint(cur);
    raf = k < 1 ? requestAnimationFrame(tick) : 0;
  };
  const onScroll = () => {
    from = cur;
    to = target();
    t0 = performance.now();
    if (!raf) raf = requestAnimationFrame(tick);
  };
  paint(0);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });
}

function revealQuote(block) {
  block.querySelectorAll('.expert-speaks-quote p').forEach((p) => {
    if (!p.querySelector('.expert-reveal-char')) charReveal(p);
  });
}

export default function decorate(block) {
  if (block.classList.contains('speaks')) {
    decorateSpeaks(block);
    if (block.classList.contains('reveal')) revealQuote(block);
    return;
  }
  if (block.querySelector(':scope > .expert-box')) return;
  const box = el('div', 'expert-box');
  const inner = el('div', 'expert-inner');
  const personCol = el('div', 'expert-person-col');
  const person = el('div', 'expert-person');
  const cardCol = el('div', 'expert-card-col', { 'data-aos': 'fade-up' });
  const card = el('div', 'expert-card');
  const head = el('div', 'expert-head');
  const heading = el('div', 'expert-heading');
  const body = el('div', 'expert-body');
  const form = el('div', 'expert-form');
  [...block.children].forEach((row) => {
    const nodes = rowNodes(row);
    const isForm = nodes.some((n) => !isHeading(n) && n.querySelector('a'));
    nodes.forEach((n) => {
      if (media(n) && !n.textContent.trim()) person.append(n);
      else if (isHeading(n)) heading.append(n);
      else if (n.querySelector('a')) {
        decorateCta(n);
        form.append(n);
      } else if (isForm && n.textContent.trim()) {
        const wrap = el('div', 'expert-input-wrap');
        const field = el('div', 'expert-field');
        const label = n.textContent.trim();
        const input = el('input', 'expert-input', {
          type: 'email',
          name: 'email',
          placeholder: label,
          'aria-label': label,
          'aria-invalid': 'false',
        });
        field.append(input);
        wrap.append(field);
        n.classList.add('expert-placeholder');
        wrap.append(n);
        form.prepend(wrap);
      } else if (n.textContent.trim()) body.append(n);
    });
  });
  head.append(heading, body);
  card.append(head, form);
  cardCol.append(card);
  personCol.append(person);
  inner.append(personCol, cardCol);
  box.append(inner);
  block.replaceChildren(box);

  import('../../scripts/aos.js')
    .then((m) => m.default(block))
    .catch(() => {});
}
