/**
 * listing-tabs — content-type tabs and topic filters of the listing (live TabsWithFilters):
 * underlined tabs on the left, a pill filter bar on the right (stacked below 768 px).
 * Schema: stardust/prototypes/insights-proposed.html (.listing-tabs). Decode tier:
 * template-slotted.
 *
 * Authoring: one row, two cells (classified by content):
 *   - the first list (<ul>) = tabs, the second list = filters
 *   - the active item is written in <strong> (default: the first item)
 *
 * D-05 / A-4 (stardust/dynamic-features.md): the case-study cards ship as authored rows in the
 * `docs` block of the same section; the live re-query on Strapi is not delivered. A tab or
 * filter click moves the active state (as on live); a filter also shows only the cards of the
 * same section whose tag list holds the filter's text ("All" shows every card).
 */

function el(tag, className, attrs = {}) {
  const n = document.createElement(tag);
  if (className) n.className = className;
  Object.entries(attrs).forEach(([k, v]) => n.setAttribute(k, v));
  return n;
}

const norm = (s) => s.replace(/\s+/g, ' ').trim().toLowerCase();

function applyFilter(block, item) {
  const section = block.closest('.section');
  if (!section) return;
  const want = norm(item.textContent);
  const isAll = item === item.parentElement.firstElementChild;
  section.querySelectorAll('.doc-card').forEach((card) => {
    const tags = [...card.querySelectorAll('.doc-card-tag')].map((t) => norm(t.textContent));
    card.hidden = !isAll && !tags.includes(want);
  });
}

function wire(list, kind, onPick) {
  const items = [...list.children];
  const active = items.find((li) => li.querySelector(':scope > strong')) || items[0];
  list.classList.add(`listing-${kind}-list`);
  list.setAttribute('role', kind === 'tab' ? 'tablist' : 'toolbar');
  items.forEach((li) => {
    li.classList.add(`listing-${kind}`);
    li.setAttribute('role', kind === 'tab' ? 'tab' : 'button');
    li.setAttribute('tabindex', '0');
    const on = li === active;
    li.classList.toggle('is-active', on);
    li.setAttribute(kind === 'tab' ? 'aria-selected' : 'aria-pressed', String(on));
  });
  const pick = (li) => {
    items.forEach((x) => {
      const on = x === li;
      x.classList.toggle('is-active', on);
      x.setAttribute(kind === 'tab' ? 'aria-selected' : 'aria-pressed', String(on));
    });
    if (onPick) onPick(li);
  };
  list.addEventListener('click', (e) => {
    const li = e.target.closest(`.listing-${kind}`);
    if (li && list.contains(li)) pick(li);
  });
  list.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    const li = e.target.closest(`.listing-${kind}`);
    if (!li || !list.contains(li)) return;
    e.preventDefault();
    pick(li);
  });
}

export default function decorate(block) {
  if (block.querySelector(':scope > .listing-tabs-inner')) return;
  const lists = [...block.querySelectorAll('ul, ol')];
  const inner = el('div', 'listing-tabs-inner');
  if (lists[0]) {
    const tabs = el('div', 'listing-tabs-tabs');
    const scroll = el('div', 'listing-tabs-scroll');
    wire(lists[0], 'tab');
    scroll.append(lists[0]);
    tabs.append(scroll);
    inner.append(tabs);
  }
  if (lists[1]) {
    const filters = el('div', 'listing-filters');
    const bar = el('div', 'listing-filters-section');
    wire(lists[1], 'filter', (li) => applyFilter(block, li));
    bar.append(lists[1]);
    filters.append(bar);
    inner.append(filters);
  }
  block.replaceChildren(inner);
}
