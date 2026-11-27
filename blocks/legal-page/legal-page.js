/**
 * legal-page — the static legal archetype (terms, privacy, cookies): a capped column with
 * the page title + subtitle, the long-form legal copy and a closing "Last updated" line.
 * Recreates the gated prototype section .legal-page-wrap (stardust/prototypes/terms.css).
 *
 * Authoring (one or more rows, classified by content, never by index):
 *   - the <h1> page title and the paragraph(s) before the first <h2> = header (subtitle)
 *   - every other heading / paragraph / list = the legal copy, in order
 *   - a closing paragraph in its own last row (or one starting "Last updated") = the
 *     last-updated line
 * Variant `lede` (privacy, cookies): the copy opens with paragraph(s) before its first
 * heading, so only paragraphs in the title's own row are the subtitle.
 */

function wrapNode(node, className) {
  const w = document.createElement('div');
  w.className = className;
  if (node) w.append(node);
  return w;
}

function collectNodes(block) {
  const out = [];
  block.querySelectorAll(':scope > div > div').forEach((cell, i) => {
    const kids = [...cell.children];
    if (kids.length) {
      kids.forEach((k) => out.push({ node: k, row: cell.parentElement, cellIndex: i }));
    } else if (cell.textContent.trim()) {
      // HARNESS-ONLY fallback (EW5): DA cells always hold a <p>; wrap the existing text nodes
      const p = document.createElement('p');
      p.append(...cell.childNodes);
      out.push({ node: p, row: cell.parentElement, cellIndex: i });
    }
  });
  return out;
}

export default function decorate(block) {
  const items = collectNodes(block);
  if (!items.length) return;
  const rows = [...block.children];
  const lastRow = rows.length > 1 ? rows[rows.length - 1] : null;

  const inner = document.createElement('div');
  inner.className = 'legal-page-inner ho-container';
  const header = document.createElement('div');
  header.className = 'legal-page-header';
  const content = document.createElement('div');
  content.className = 'legal-page-content';
  const updated = document.createElement('div');
  updated.className = 'legal-page-last-updated';

  const titleIdx = items.findIndex(({ node }) => node.matches('h1'));
  const firstH2 = items.findIndex(({ node }, i) => i > titleIdx && node.matches('h2, h3'));
  const lastRowItems = lastRow ? items.filter(({ row }) => row === lastRow) : [];
  const lastRowIsFooter = lastRowItems.length > 0
    && lastRowItems.every(({ node }) => node.matches('p'));
  const titleRow = titleIdx >= 0 ? items[titleIdx].row : null;
  const lede = block.classList.contains('lede');

  items.forEach(({ node, row }, i) => {
    const text = node.textContent.trim();
    if (i === titleIdx) {
      header.append(wrapNode(node, 'legal-page-title'));
    } else if (titleIdx >= 0 && i > titleIdx && (firstH2 < 0 || i < firstH2)
      && node.matches('p') && !(lastRowIsFooter && row === lastRow)
      && (!lede || row === titleRow)) {
      header.append(wrapNode(node, 'legal-page-subtitle'));
    } else if ((lastRowIsFooter && row === lastRow)
      || (i === items.length - 1 && /^last updated/i.test(text))) {
      updated.append(node);
    } else {
      content.append(node);
    }
  });

  if (header.children.length) inner.append(header);
  inner.append(content);
  if (updated.children.length) inner.append(updated);
  block.replaceChildren(inner);
}
