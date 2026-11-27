/**
 * docs — customer-success document cards (live DocumentCards, D-05 authored rows): a centred
 * title over a two-column grid of bordered cards (tag chips + date chip, title, description,
 * download CTA) and a multicolour "view all" control.
 * Schema: stardust/eds-schema/adobe-expertise-aem-sites.json (section 13).
 * Decode tier: template-slotted head + reconstructive cards.
 *
 * Authoring rows (classified by content, never by index):
 *   - title row: the section heading alone
 *   - card rows (any number): tag list (<ul>), date <p>, card title (heading), description
 *     <p>(s), CTA <p> written wholly in <strong> (a link inside is kept)
 *   - more row: one <p> (no heading) = the multicolour "view all" control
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

// Presentation refinement only (EW2): the live chip's text sits in an inner span; the
// authored <li> keeps its text and index.
function wrapText(node) {
  [...node.childNodes].forEach((t) => {
    if (t.nodeType !== 3 || !t.textContent.trim()) return;
    const span = document.createElement('span');
    t.replaceWith(span);
    span.append(t);
  });
}

const isHeading = (n) => n.matches('h1, h2, h3, h4, h5, h6');
const isStrongOnly = (n) => {
  const s = n.querySelector('strong');
  return !!s && s.textContent.trim() === n.textContent.trim();
};

// the CTA <p> moves into a button-styled wrapper (EW3/EW7: no <button> hosts authored text)
function buildCta(p) {
  // role=button: the live control is a download button (its modal is not delivered)
  const btn = el('div', 'btn-primary doc-card-cta', { role: 'button' });
  const glow = el('span', 'btn-primary-glow', { 'aria-hidden': 'true' });
  glow.append(el('span'), el('span'), el('span'));
  const label = el('div', 'btn-primary-label');
  label.append(p);
  label.insertAdjacentHTML('beforeend', `<span>${ARROW}</span>`);
  btn.append(glow, label);
  return btn;
}

function buildCard(nodes) {
  const card = el('div', 'doc-card');
  const content = el('div', 'doc-card-content');
  const meta = el('div', 'doc-card-meta');
  const tags = el('div', 'doc-card-tags');
  const title = el('div', 'doc-card-title');
  const desc = el('div', 'doc-card-desc');
  let cta = null;
  let seenTitle = false;
  nodes.forEach((n) => {
    if (n.matches('ul, ol')) {
      n.classList.add('doc-card-tag-list');
      [...n.children].forEach((li) => {
        li.classList.add('doc-card-tag');
        wrapText(li);
      });
      tags.append(n);
    } else if (isHeading(n) && !seenTitle) {
      title.append(n);
      seenTitle = true;
    } else if (!seenTitle && n.textContent.trim()) {
      const d = el('div', 'doc-card-date');
      d.append(n);
      meta.append(d);
    } else if (isStrongOnly(n) || n.querySelector('a')) {
      cta = buildCta(n);
    } else if (n.textContent.trim()) desc.append(n);
  });
  meta.prepend(tags);
  content.append(meta, title, desc);
  if (cta) content.append(cta);
  card.append(content);
  return card;
}

export default function decorate(block) {
  if (block.querySelector(':scope > .docs-inner')) return;
  const inner = el('div', 'docs-inner');
  const title = el('div', 'docs-title');
  const grid = el('div', 'docs-grid');
  const more = el('div', 'docs-more');
  [...block.children].forEach((row) => {
    const nodes = rowNodes(row);
    if (!nodes.length) return;
    const headings = nodes.filter(isHeading);
    if (!grid.children.length && nodes.length === headings.length) {
      title.append(...nodes);
    } else if (headings.length || nodes.some((n) => n.matches('ul, ol'))) {
      grid.append(buildCard(nodes));
    } else {
      const btn = el('div', 'btn-multicolor');
      btn.append(...nodes);
      more.append(btn);
    }
  });
  if (title.children.length) inner.append(title);
  inner.append(grid);
  if (more.children.length) inner.append(more);
  block.replaceChildren(inner);
}
