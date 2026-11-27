/**
 * cases — case-study slider cards (live SliderCards): a centred title over a row of cards
 * that expand on hover from 900 px (the first card open at rest) and stack below 900 px with
 * the active card expanded (tap a card to open it). Each card: client logo, company, stat
 * values, a line of copy and a CTA. Schema: stardust/eds-schema/index.json.
 * Decode tier: template-slotted title + reconstructive cards.
 *
 * Authoring rows (classified by content):
 *   - title row: the <h2>
 *   - card rows: logo picture, then text paragraphs — first = company, last = copy, the ones
 *     between = stat values — then the CTA link (in <strong>)
 * The collapsed-state logo is a presentational clone (stripped, EW4).
 */

const CHEVRON = '<svg class="case-card-chevron" width="16" height="16" viewBox="0 0 16 16" '
  + 'fill="none" aria-hidden="true"><path d="M4 6L8 10L12 6" stroke="currentColor" '
  + 'stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"></path></svg>';
const ARROW = '<svg xmlns="http://www.w3.org/2000/svg" width="19" height="18" viewBox="0 0 19 18" '
  + 'fill="none" aria-hidden="true"><path d="M1.72193 7.44719C1.08245 7.45083 0.566993 7.97218 '
  + '0.57063 8.61166C0.574267 9.25114 1.09562 9.7666 1.7351 9.76296L1.72193 7.44719ZM17.8487 '
  + '9.33216C18.2983 8.8774 18.2942 8.14427 17.8394 7.69466L10.4287 0.367833C9.974 -0.0817766 '
  + '9.24086 -0.0776072 8.79125 0.377148C8.34164 0.831902 8.34581 1.56503 8.80057 2.01465L15.3878 '
  + '8.52738L8.87508 15.1146C8.42547 15.5694 8.42964 16.3025 8.88439 16.7521C9.33915 17.2017 '
  + '10.0723 17.1976 10.5219 16.7428L17.8487 9.33216ZM1.72852 8.60507L1.7351 9.76296L17.0319 '
  + '9.67595L17.0253 8.51807L17.0187 7.36018L1.72193 7.44719L1.72852 8.60507Z" fill="white">'
  + '</path></svg>';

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

function wrap(node, className) {
  const w = div(className);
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

function decorateCta(p) {
  const a = p.querySelector('a');
  if (!a) return;
  a.classList.add('btn-primary', 'btn-primary-small');
  const glow = document.createElement('span');
  glow.className = 'btn-primary-glow';
  glow.setAttribute('aria-hidden', 'true');
  glow.append(document.createElement('span'), document.createElement('span'));
  glow.append(document.createElement('span'));
  const label = document.createElement('span');
  label.className = 'btn-primary-label';
  const inner = document.createElement('span');
  inner.append(...a.childNodes);
  label.append(inner);
  label.insertAdjacentHTML('beforeend', ARROW);
  a.append(glow, label);
}

function buildCard(nodes) {
  const card = div('case-card');
  const pic = nodes.map((n) => (!n.textContent.trim() ? media(n) : null)).find(Boolean);
  const ctas = nodes.filter((n) => n.querySelector && n.querySelector('a') && !media(n));
  const texts = nodes.filter((n) => n.textContent.trim() && !ctas.includes(n));
  const mediaBox = div('case-card-media');
  const holder = div('case-card-logo');
  mediaBox.append(holder);
  const collapsed = div('case-card-collapsed');
  if (pic) {
    holder.append(pic);
    collapsed.append(stripInstrumentation(pic.cloneNode(true)));
  }
  collapsed.insertAdjacentHTML('beforeend', CHEVRON);
  const expanded = div('case-card-expanded');
  const facts = div('case-card-facts');
  const [company, ...restTexts] = texts;
  const copy = restTexts.length ? restTexts.pop() : null;
  if (company) facts.append(wrap(company, 'case-card-company'));
  if (restTexts.length) {
    const stats = div('case-card-stats');
    restTexts.forEach((t) => stats.append(wrap(wrap(t, 'case-card-value'), 'case-card-stat')));
    facts.append(stats);
  }
  if (copy) facts.append(wrap(copy, 'case-card-text'));
  expanded.append(facts);
  if (ctas.length) {
    const cta = div('case-card-cta');
    ctas.forEach((p) => {
      decorateCta(p);
      cta.append(p);
    });
    expanded.append(cta);
  }
  card.append(mediaBox, collapsed, expanded);
  return card;
}

export default function decorate(block) {
  const rows = [...block.children];
  if (!rows.length) return;
  const inner = div('cases-inner', { 'data-aos': 'fade-up' });
  const title = div('cases-title');
  const stage = div('cases-stage');
  const cards = [];
  rows.forEach((row) => {
    const nodes = rowNodes(row);
    if (!nodes.length) return;
    const heading = nodes.find((n) => n.matches('h1, h2, h3, h4, h5, h6'));
    if (heading && !nodes.some((n) => media(n))) {
      nodes.forEach((n) => title.append(n));
      return;
    }
    cards.push(buildCard(nodes));
  });
  if (cards[0]) cards[0].classList.add('case-card-active');
  cards.forEach((card) => {
    card.addEventListener('click', (e) => {
      if (e.target.closest('a')) return;
      cards.forEach((c) => c.classList.toggle('case-card-active', c === card));
    });
  });
  stage.append(...cards);
  if (title.children.length) inner.append(title);
  inner.append(stage);
  block.replaceChildren(inner);

  import('../../scripts/aos.js')
    .then((m) => m.default(block))
    .catch(() => {});
}
