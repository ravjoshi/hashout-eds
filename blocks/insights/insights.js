/**
 * insights — insight cards (live InsightCards): a bordered rounded box holding a grid of
 * question headings (one column below 1024 px, two above) and a CTA aligned right.
 * Schema: stardust/eds-schema/adobe-expertise-aem-sites.json (section 9).
 * Decode tier: reconstructive (one column per authored heading group).
 *
 * Authoring rows (classified by content, never by index):
 *   - column rows (any number): a heading, optionally followed by body <p>(s)
 *   - CTA row: link(s) (<strong><a>)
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

const isHeading = (n) => n.matches('h1, h2, h3, h4, h5, h6');

export default function decorate(block) {
  if (block.querySelector(':scope > .insights-box')) return;
  const box = el('div', 'insights-box');
  const grid = el('div', 'insights-grid');
  const cta = el('div', 'insights-cta', { 'data-aos': 'fade-up', 'data-aos-delay': '400' });
  let col = null;
  [...block.children].flatMap(rowNodes).forEach((n) => {
    if (!isHeading(n) && n.querySelector('a')) {
      decorateCta(n);
      cta.append(n);
      return;
    }
    if (isHeading(n) || !col) {
      const delay = String(Math.min(grid.children.length, 5) * 100);
      col = el('div', 'insights-col', { 'data-aos': 'fade-up', 'data-aos-delay': delay });
      grid.append(col);
    }
    // consecutive body nodes of a column share one .insights-body wrapper
    const last = col.lastElementChild;
    if (!isHeading(n) && last && last.classList.contains('insights-body')) {
      last.append(n);
      return;
    }
    const w = el('div', isHeading(n) ? 'insights-heading' : 'insights-body');
    w.append(n);
    col.append(w);
  });
  box.append(grid);
  if (cta.children.length) box.append(cta);
  block.replaceChildren(box);

  import('../../scripts/aos.js')
    .then((m) => m.default(block))
    .catch(() => {});
}
