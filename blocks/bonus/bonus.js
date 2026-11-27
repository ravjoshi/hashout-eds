/**
 * bonus — the feature band (live BonusSection): an optional centred kicker over a bordered
 * gradient panel holding the title / subtitle, the body copy with an optional CTA, and an
 * illustration bleeding off the panel's bottom-right corner.
 * Schema: stardust/eds-schema/adobe-expertise-aem-sites.json (sections 3 and 12).
 * Decode tier: template-slotted (every slot is rendered, empty when not authored, as on the
 * live page where the empty kicker / subtitle still take their margins).
 *
 * Authoring rows (classified by content, never by index):
 *   - headings: <h3> = subtitle; an <h2> written wholly in <strong> = gradient title;
 *     any other <h2> = kicker above the panel
 *   - body <p>(s); CTA links (<strong><a>)
 *   - one picture = the illustration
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
const isGradient = (h) => {
  const em = h.querySelector('strong, em');
  return !!em && em.textContent.trim() === h.textContent.trim();
};

export default function decorate(block) {
  if (block.querySelector(':scope > .bonus-inner')) return;
  const nodes = [...block.children].flatMap(rowNodes);
  const inner = el('div', 'bonus-inner', { 'data-aos': 'fade-up', 'data-aos-duration': '600' });
  const kicker = el('div', 'bonus-kicker', { 'data-aos': 'fade-up', 'data-aos-delay': '200' });
  const panel = el('div', 'bonus-panel', { 'data-aos': 'fade-up', 'data-aos-delay': '400' });
  const head = el('div', 'bonus-head');
  const titleWrap = el('div', 'bonus-title-wrap', { 'data-aos': 'fade-up', 'data-aos-delay': '500' });
  const subtitle = el('div', 'bonus-subtitle', { 'data-aos': 'fade-up', 'data-aos-delay': '600' });
  const row = el('div', 'bonus-row');
  const content = el('div', 'bonus-content');
  const text = el('div', 'bonus-text', { 'data-aos': 'fade-up', 'data-aos-delay': '700' });
  const cta = el('div', 'bonus-cta');
  const mediaBox = el('div', 'bonus-media', { 'data-aos': 'fade-up', 'data-aos-delay': '900' });
  nodes.forEach((n) => {
    if (n.matches('h3, h4, h5, h6')) subtitle.append(n);
    else if (n.matches('h1, h2') && isGradient(n)) {
      const t = el('div', 'bonus-title', { 'data-aos': 'fade-up', 'data-aos-duration': '400' });
      n.querySelectorAll('strong, em').forEach((s) => s.classList.add('rich-highlight'));
      t.append(n);
      titleWrap.append(t);
    } else if (n.matches('h1, h2')) kicker.append(n);
    else if (media(n) && !n.textContent.trim()) mediaBox.append(n);
    else if (n.querySelector('a')) {
      decorateCta(n);
      const w = el('div', '', { 'data-aos': 'fade-up', 'data-aos-delay': '700' });
      w.append(n);
      cta.append(w);
    } else if (n.textContent.trim()) text.append(n);
  });
  head.append(titleWrap, subtitle);
  content.append(text, cta);
  row.append(content);
  if (mediaBox.children.length) row.append(mediaBox);
  panel.append(head, row);
  inner.append(kicker, panel);
  block.replaceChildren(inner);

  import('../../scripts/aos.js')
    .then((m) => m.default(block))
    .catch(() => {});
}
