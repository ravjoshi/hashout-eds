/**
 * solutions — cards with logo (live SolutionsSection): a bordered rounded panel over a
 * decorative background, a centred title, a grid of white cards (icon, title, text) and an
 * optional CTA. Schema: stardust/eds-schema/adobe-expertise-aem-sites.json (section 4).
 * Decode tier: template-slotted head + reconstructive cards.
 *
 * Authoring rows (classified by content, never by index):
 *   - title row: one heading or one <p> (no picture); gradient words in <strong>
 *   - card rows (any number): icon picture, card title <p>/<h3>, card text <p>(s); the
 *     `plain` variant (live default SolutionsSection) has no icon: card title + text only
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

// Presentation refinement only (EW2): the live title's text sits in a span.rich-default.
function richDefault(node) {
  [...node.childNodes].forEach((n) => {
    if (n.nodeType !== 3 || !n.textContent.trim()) return;
    const span = document.createElement('span');
    span.className = 'rich-default';
    n.replaceWith(span);
    span.append(n);
  });
  // gradient words in the title are authored <strong> (live span.rich-highlight)
  node.querySelectorAll('strong').forEach((s) => s.classList.add('rich-highlight'));
}

// Presentation refinement only (EW2): the live card title's text sits in an inner span.
function wrapText(node) {
  [...node.childNodes].forEach((n) => {
    if (n.nodeType !== 3 || !n.textContent.trim()) return;
    const span = document.createElement('span');
    n.replaceWith(span);
    span.append(n);
  });
}

const media = (n) => (n.matches('picture, img') ? n : n.querySelector('picture, img'));

export default function decorate(block) {
  if (block.querySelector(':scope > .solutions-inner')) return;
  const inner = el('div', 'solutions-inner', { 'data-aos': 'fade-in', 'data-aos-duration': '600' });
  const content = el('div', 'solutions-content');
  const title = el('div', 'solutions-title', { 'data-aos': 'fade-up', 'data-aos-delay': '200' });
  const grid = el('div', 'solutions-grid', { 'data-aos': 'fade-up', 'data-aos-delay': '400' });
  const ctas = el('div', 'solutions-cta', { 'data-aos': 'fade-up', 'data-aos-delay': '100' });
  let i = 0;
  [...block.children].forEach((row) => {
    const nodes = rowNodes(row);
    if (!nodes.length) return;
    const pic = nodes.find((n) => media(n) && !n.textContent.trim());
    const texts = nodes.filter((n) => n !== pic && n.textContent.trim());
    // a card is a row with an icon, or (cards without logo) a title + text pair without links
    const linkless = !texts.some((n) => n.querySelector('a'));
    const isCard = texts.length && (pic || (texts.length > 1 && linkless));
    if (isCard) {
      const cell = el('div', '', { 'data-aos': 'fade-up', 'data-aos-delay': String(i * 150) });
      const card = el('div', 'solution-card');
      if (pic) {
        const icon = el('div', 'solution-card-icon');
        icon.append(pic);
        card.append(icon);
      }
      const [t, ...rest] = texts;
      const tw = el('div', 'solution-card-title');
      wrapText(t);
      tw.append(t);
      card.append(tw);
      if (rest.length) {
        const d = el('div', 'solution-card-text');
        d.append(...rest);
        card.append(d);
      }
      cell.append(card);
      grid.append(cell);
      i += 1;
    } else if (texts.some((n) => n.querySelector('a'))) {
      texts.forEach((n) => {
        decorateCta(n);
        const w = el('div');
        w.append(n);
        ctas.append(w);
      });
    } else if (texts.length) {
      texts.forEach((n) => richDefault(n));
      title.append(...texts);
    }
  });
  if (title.children.length) content.append(title);
  content.append(grid);
  if (ctas.children.length) content.append(ctas);
  inner.append(el('div', 'solutions-bg', { 'aria-hidden': 'true' }), content);
  block.replaceChildren(inner);

  import('../../scripts/aos.js')
    .then((m) => m.default(block))
    .catch(() => {});
}
