/**
 * jobs — open positions (live JobCard grid, D-04 careers-jobs, data-fed): a heading and lead
 * over a 1 / 2-column grid of job cards (title, location, APPLY NOW button).
 * Schema: stardust/eds-schema/careers.json (section jobs). Decode tier: template-slotted head
 * + reconstructive cards.
 *
 * Authoring rows (classified by content, never by index):
 *   - head row: the heading (h2), then the lead <p>
 *   - job rows: the title <p>, the location <p>, the apply link <p>
 * Data-fed (stardust/dynamic-features.md D-04): the authored rows are the captured snapshot
 * and the failure fallback; after decoration the public Keka feed (CORS *) is fetched and,
 * only when its list differs, the cards are re-rendered from it (location falls back to
 * "Remote" when Keka lists none — the live JobCard behaviour).
 * @ew-exempt data-fed — feed-rendered cards (only when the feed differs from the authored
 *   snapshot) are generated, not authored
 */

const KEKA_JOBS = 'https://hashout.keka.com/careers/api/embedjobs/default/active/a9bb1e67-3506-4465-8d29-9542a0d1e631';
const KEKA_DETAIL = 'https://hashout.keka.com/careers/default/jobdetails/';

function el(tag, className, attrs = {}) {
  const n = document.createElement(tag);
  if (className) n.className = className;
  Object.entries(attrs).forEach(([k, v]) => n.setAttribute(k, v));
  return n;
}

function wrapNode(node, className, attrs) {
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

function buttonize(a) {
  if (!a || a.classList.contains('btn-primary')) return;
  a.classList.remove('button', 'primary', 'secondary');
  a.classList.add('btn-primary');
  if (/^https?:/.test(a.getAttribute('href') || '')) a.setAttribute('target', '_blank');
  const glow = el('span', 'btn-primary-glow', { 'aria-hidden': 'true' });
  glow.append(el('span'), el('span'), el('span'));
  const label = el('span', 'btn-primary-label');
  const inner = el('span');
  inner.append(...a.childNodes);
  label.append(inner);
  a.append(glow, label);
}

function buildCard(nodes, index) {
  const cell = el('div', 'jobs-cell', { 'data-aos': 'fade-up', 'data-aos-delay': String(index * 100) });
  const card = el('div', 'job-card');
  const ctas = nodes.filter((n) => n.querySelector('a') || n.matches('a'));
  const texts = nodes.filter((n) => !ctas.includes(n) && n.textContent.trim());
  const [title, ...locs] = texts;
  if (title) card.append(wrapNode(title, 'job-card-title'));
  if (locs.length) {
    const loc = el('div', 'job-card-loc');
    loc.append(...locs);
    card.append(loc);
  }
  const apply = el('div', 'job-card-apply');
  ctas.forEach((c) => {
    buttonize(c.matches('a') ? c : c.querySelector('a'));
    apply.append(c);
  });
  card.append(apply);
  cell.append(card);
  return cell;
}

function feedCard(job, index) {
  const title = el('p');
  title.textContent = job.title;
  const loc = el('p');
  loc.textContent = job.loc;
  const p = el('p');
  const a = el('a', '', { href: job.href });
  a.textContent = 'APPLY NOW';
  p.append(a);
  return buildCard([title, loc, p], index);
}

async function refreshFromFeed(grid) {
  let jobs;
  try {
    const res = await fetch(KEKA_JOBS, { headers: { accept: 'application/json' } });
    if (!res.ok) return;
    jobs = await res.json();
  } catch (e) {
    return;
  }
  if (!Array.isArray(jobs) || !jobs.length) return;
  const rows = jobs.map((j) => ({
    title: String(j.title || ''),
    loc: `Location: ${(j.jobLocations && j.jobLocations[0] && j.jobLocations[0].name) || 'Remote'}`,
    href: `${KEKA_DETAIL}${j.id}`,
  }));
  const cells = [...grid.querySelectorAll('.jobs-cell')];
  const read = (c, sel) => (c.querySelector(sel) ? c.querySelector(sel).textContent.trim() : '');
  const same = cells.length === rows.length && cells.every((c, i) => {
    const a = c.querySelector('a');
    return read(c, '.job-card-title') === rows[i].title.trim()
      && read(c, '.job-card-loc') === rows[i].loc.trim()
      && a && a.href === rows[i].href;
  });
  if (same) return;
  grid.replaceChildren(...rows.map((r, i) => feedCard(r, i)));
  grid.querySelectorAll('[data-aos]').forEach((n) => n.classList.add('aos-animate'));
}

export default function decorate(block) {
  if (block.querySelector(':scope > .jobs-grid')) return;
  const nodesHead = [];
  const grid = el('div', 'jobs-grid');
  let count = 0;
  [...block.children].forEach((row) => {
    const nodes = rowNodes(row);
    if (!nodes.length) return;
    if (nodes.some((n) => n.matches('h1, h2, h3, h4, h5, h6'))) {
      nodesHead.push(...nodes);
      return;
    }
    grid.append(buildCard(nodes, count));
    count += 1;
  });
  const parts = [];
  nodesHead.forEach((n) => {
    const heading = n.matches('h1, h2, h3, h4, h5, h6');
    parts.push(wrapNode(n, heading ? 'jobs-title' : 'jobs-lead', {
      'data-aos': 'fade-up', 'data-aos-delay': '200',
    }));
  });
  block.replaceChildren(...parts, grid);

  import('../../scripts/aos.js')
    .then((m) => m.default(block))
    .catch(() => {});
  refreshFromFeed(grid);
}
