/**
 * table — a data table authored as block rows (DA turns a bare <table> into a block, so
 * tables are authored this way). Recreates the live BlogDetails markdown table
 * (.BlogDetails_markdown-table, article body).
 *
 * Authoring: one row per table row, one cell per column. The FIRST row is the header row
 * (rendered as <thead><th>); every other row renders as <tbody><td>. Cell content is
 * moved, never copied (EW1).
 */
export default function decorate(block) {
  if (block.querySelector(':scope > table')) return;
  const rows = [...block.children];
  if (!rows.length) return;
  const table = document.createElement('table');
  const thead = document.createElement('thead');
  const tbody = document.createElement('tbody');
  rows.forEach((row, i) => {
    const tr = document.createElement('tr');
    [...row.children].forEach((cell) => {
      const c = document.createElement(i === 0 ? 'th' : 'td');
      c.append(...cell.childNodes);
      tr.append(c);
    });
    (i === 0 ? thead : tbody).append(tr);
  });
  table.append(thead, tbody);
  block.replaceChildren(table);
}
