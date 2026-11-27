/**
 * capabilities — "connected capability cards": an intro column (eyebrow, gradient title,
 * lede) beside capability cards split over two columns, each card a title, a line of copy
 * and a list of capability tags (links with a hover arrow). Recreates the prototype section
 * .capabilities (stardust/prototypes/index.css). Schema: stardust/eds-schema/index.json.
 * Decode tier: template-slotted intro + reconstructive cards.
 *
 * Authoring rows (classified by content):
 *   - intro row (the row with the <h2>, or the first row without an <h3>): optional eyebrow
 *     <p> before the heading, the <h2> (wrap gradient text in <strong>), lede <p> after it
 *   - card rows: <h3> title, <p> copy, <ul> of links (the tags)
 * Cards fill the first column first: ceil(n / 2) cards left, the rest right.
 */

const ARROW = '<svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">'
  + '<path d="M3 11L11 3M11 3H4M11 3V10" stroke="white" stroke-width="1.5" '
  + 'stroke-linecap="round" stroke-linejoin="round"></path></svg>';

function div(className, attrs = {}) {
  const n = document.createElement('div');
  n.className = className;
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

function decorateTags(list) {
  list.querySelectorAll('a').forEach((a) => {
    if (a.querySelector('.capabilities-tag-arrow')) return;
    // presentation refinement only (EW2): the label span carries the hover gradient
    const label = document.createElement('span');
    label.className = 'capabilities-tag-label';
    label.append(...a.childNodes);
    a.append(label);
    const arrow = document.createElement('span');
    arrow.className = 'capabilities-tag-arrow';
    arrow.setAttribute('aria-hidden', 'true');
    arrow.innerHTML = ARROW;
    a.append(arrow);
  });
}

export default function decorate(block) {
  const rows = [...block.children];
  if (!rows.length) return;
  const intro = div('capabilities-intro');
  const cards = [];
  rows.forEach((row) => {
    const nodes = rowNodes(row);
    if (!nodes.length) return;
    const isCard = nodes.some((n) => n.matches('h3, h4')) && !nodes.some((n) => n.matches('h1, h2'));
    if (!isCard) {
      const heading = nodes.find((n) => n.matches('h1, h2, h3, h4, h5, h6'));
      const hIdx = nodes.indexOf(heading);
      // eyebrow before the heading, the title wrapper, lede(s) after it
      nodes.forEach((n, i) => {
        let cls = 'capabilities-desc';
        if (n === heading) cls = 'capabilities-title';
        else if (heading && i < hIdx) cls = 'capabilities-eyebrow';
        const w = div(cls);
        w.append(n);
        intro.append(w);
      });
      return;
    }
    const card = div('capabilities-card');
    const text = div('capabilities-card-text');
    const tags = div('capabilities-card-tags');
    nodes.forEach((n) => {
      if (n.matches('ul, ol') || (n.matches('p') && n.querySelector('a'))) {
        decorateTags(n);
        tags.append(n);
      } else text.append(n);
    });
    card.append(text);
    if (tags.children.length) card.append(tags);
    cards.push(card);
  });

  const inner = div('capabilities-inner');
  const layout = div('capabilities-layout');
  layout.append(intro);
  const grid = div('capabilities-cards');
  const split = Math.ceil(cards.length / 2);
  [cards.slice(0, split), cards.slice(split)].forEach((group) => {
    if (!group.length) return;
    const col = div('capabilities-col');
    col.append(...group);
    grid.append(col);
  });
  layout.append(grid);
  inner.append(layout);
  block.setAttribute('data-aos', 'fade-up');
  block.replaceChildren(inner);

  import('../../scripts/aos.js')
    .then((m) => m.default(block))
    .catch(() => {});
}
