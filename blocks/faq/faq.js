/**
 * faq — accordion (live Accordion): a kicker + title intro over question rows; each row
 * toggles on its own (panel max-height 0 -> 24rem with opacity, 300 ms; icon plus <-> close).
 * Schema: stardust/eds-schema/index.json. Decode tier: template-slotted intro +
 * reconstructive items.
 *
 * Authoring rows (classified by content):
 *   - intro row (the row with a heading): kicker <p> before the <h2>; in the title, <del> is
 *     the struck-through phrase and <strong> the gradient highlight
 *   - item rows: the question <p> first, then the answer (any paragraphs / lists); or two
 *     cells question | answer
 * EW7: the question text sits in a div that takes the click; the <button> is icon-only.
 */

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

const icon = (name) => `${window.hlx?.codeBasePath || ''}/blocks/faq/${name}.svg`;

function buildItem(nodes, idx, uid) {
  const [question, ...answer] = nodes;
  const row = el('div', 'faq-row', { 'data-aos': 'fade-up' });
  const item = el('div', 'faq-item');
  const head = el('div', 'faq-question');
  const panelId = `${uid}-panel-${idx}`;
  head.append(wrap(question, 'faq-question-text'));
  const toggle = el('button', 'faq-toggle', {
    type: 'button',
    'aria-expanded': 'false',
    'aria-controls': panelId,
    'aria-label': 'Open',
  });
  const img = el('img', '', {
    src: icon('plus'), alt: 'Open', width: '35', height: '35',
  });
  toggle.append(img);
  head.append(toggle);
  const panel = el('div', 'faq-panel', { id: panelId });
  const ans = el('div', 'faq-answer');
  ans.append(...answer);
  panel.append(ans);
  item.append(head, panel);
  row.append(item);
  head.addEventListener('click', () => {
    const open = item.classList.toggle('is-open');
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close' : 'Open');
    img.src = icon(open ? 'close' : 'plus');
    img.alt = open ? 'Close' : 'Open';
  });
  return row;
}

let count = 0;

// Presentation refinement only (EW2): the live title's text sits in an inner span; the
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
  count += 1;
  const uid = `faq-${count}`;
  const inner = el('div', 'faq-inner', { 'data-aos': 'fade-in', 'data-aos-duration': '600' });
  const intro = el('div', 'faq-intro');
  const list = el('div', 'faq-list');
  let idx = 0;
  rows.forEach((row) => {
    const nodes = rowNodes(row);
    if (!nodes.length) return;
    if (nodes.some((n) => n.matches('h1, h2, h3, h4, h5, h6'))) {
      nodes.forEach((n) => {
        if (n.matches('h1, h2, h3, h4, h5, h6')) {
          richDefault(n);
          intro.append(wrap(n, 'faq-title', { 'data-aos': 'fade-up', 'data-aos-duration': '400' }));
        } else {
          intro.append(wrap(n, 'faq-kicker', { 'data-aos': 'fade-up', 'data-aos-delay': '100' }));
        }
      });
      return;
    }
    idx += 1;
    list.append(buildItem(nodes, idx, uid));
  });
  if (intro.children.length) inner.append(intro);
  inner.append(list);
  block.replaceChildren(inner);

  import('../../scripts/aos.js')
    .then((m) => m.default(block))
    .catch(() => {});
}
