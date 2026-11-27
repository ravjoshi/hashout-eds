/**
 * blog-rail — dated blog-card rail (dynamic feature D-06): a title bar with a "view all"
 * link over a grid of blog cards (image, title, excerpt, tags; the whole card links, EW6;
 * hover glow). Schema: stardust/eds-schema/index.json. Decode tier: template-slotted head +
 * reconstructive cards.
 *
 * D-06 disposition (stardust/dynamic-features.md): interim — the captured cards ship as
 * authored rows; the index top-up is wired but OFF until the owner decides (A-5). Add the
 * variant `index` to fill the rail from /query-index.json (paths under /blog/, newest
 * `publication-date` first) up to `limit-<n>` cards (default: the authored count, else 6).
 *
 * Authoring rows (classified by content):
 *   - head row (no picture): the <h2> and a <p> with the "view all" link
 *   - card rows: picture, a heading holding the article link, excerpt <p>, <ul> of tags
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
    let kids = [...cell.children];
    if (kids.length === 1 && kids[0].tagName === 'P' && kids[0].querySelector('picture, img')
        && kids[0].textContent.trim()) {
      kids = [...kids[0].childNodes].filter((n) => n.nodeType === 1);
    }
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

const media = (n) => (n.matches('picture, img') ? n : n.querySelector('picture, img'));

function glow() {
  const g = el('div', 'glow-card-glow', { 'aria-hidden': 'true' });
  g.append(el('span'), el('span'), el('span'));
  return g;
}

function buildCard(parts, delay) {
  const cell = el('div', '', { 'data-aos': 'fade-up', 'data-aos-delay': String(delay) });
  const card = el(parts.href ? 'a' : 'div', 'blog-card glow-card');
  if (parts.href) card.setAttribute('href', parts.href);
  const inner = el('div', 'blog-card-inner');
  if (parts.picture) inner.append(wrap(parts.picture, 'blog-card-media'));
  const body = el('div', 'blog-card-body');
  if (parts.title) body.append(wrap(parts.title, 'blog-card-title'));
  parts.texts.forEach((t) => body.append(wrap(t, 'blog-card-excerpt')));
  if (parts.tags) {
    const meta = el('div', 'blog-card-meta');
    meta.append(wrap(parts.tags, 'blog-card-tags'));
    body.append(meta);
  }
  inner.append(body);
  card.append(glow(), inner);
  cell.append(card);
  return cell;
}

function fromRow(nodes) {
  const parts = { texts: [] };
  nodes.forEach((n) => {
    const m = media(n);
    if (m && !n.textContent.trim()) {
      if (!parts.picture) parts.picture = m;
    } else if (n.matches('h1, h2, h3, h4, h5, h6')) {
      parts.title = n;
    } else if (n.matches('ul, ol')) {
      parts.tags = n;
    } else if (n.querySelector('a') && !n.textContent.replace(n.querySelector('a').textContent, '').trim()) {
      parts.link = n;
    } else parts.texts.push(n);
  });
  const a = (parts.title && parts.title.querySelector('a')) || (parts.link && parts.link.querySelector('a'));
  if (a) {
    parts.href = a.getAttribute('href');
    a.replaceWith(...a.childNodes);
  }
  if (parts.link && !parts.link.textContent.trim()) parts.link.remove();
  else if (parts.link) parts.texts.push(parts.link);
  return parts;
}

async function topUp(block, grid, limit) {
  try {
    const resp = await fetch('/query-index.json');
    if (!resp.ok) return;
    const { data = [] } = await resp.json();
    const have = new Set([...grid.querySelectorAll('a.blog-card')]
      .map((a) => new URL(a.href, window.location).pathname.replace(/\/$/, '').toLowerCase()));
    const rows = data
      .filter((r) => r.path && r.path.startsWith('/blog/'))
      .filter((r) => !have.has(r.path.replace(/\/$/, '').toLowerCase()))
      .sort((a, b) => String(b['publication-date'] || '').localeCompare(String(a['publication-date'] || '')));
    let i = grid.children.length;
    rows.slice(0, Math.max(0, limit - i)).forEach((r) => {
      const title = el('h3');
      title.textContent = r.title || '';
      const texts = [];
      if (r.description) {
        const p = el('p');
        p.textContent = r.description;
        texts.push(p);
      }
      let picture = null;
      if (r.image) picture = el('img', '', { src: r.image, alt: r.title || '', loading: 'lazy' });
      grid.append(buildCard({
        href: r.path, title, texts, picture,
      }, Math.min(i, 5) * 100));
      i += 1;
    });
    const aos = await import('../../scripts/aos.js');
    aos.default(block);
  } catch (e) {
    // the index is an enhancement; the authored cards stay
  }
}

export default function decorate(block) {
  const rows = [...block.children];
  const inner = el('div', 'blog-rail-inner');
  const fade = el('div', 'blog-rail-fade', { 'data-aos': 'fade-in' });
  const head = el('div', 'blog-rail-head');
  const bar = el('div', 'blog-rail-bar');
  const grid = el('div', 'blog-rail-grid');
  let i = 0;
  rows.forEach((row) => {
    const nodes = rowNodes(row);
    if (!nodes.length) return;
    if (!nodes.some((n) => media(n) && !n.textContent.trim())) {
      nodes.forEach((n) => {
        if (n.matches('h1, h2, h3, h4, h5, h6')) {
          bar.append(wrap(n, 'blog-rail-title', { 'data-aos': 'fade-up', 'data-aos-delay': '200' }));
        } else if (n.querySelector('a')) {
          bar.append(wrap(n, 'blog-rail-all', { 'data-aos': 'fade-up', 'data-aos-delay': '100' }));
        } else bar.append(wrap(n, 'blog-rail-desc'));
      });
      return;
    }
    grid.append(buildCard(fromRow(nodes), Math.min(i, 5) * 100));
    i += 1;
  });
  head.append(bar);
  fade.append(head, grid);
  inner.append(fade);
  block.replaceChildren(inner);

  if (block.classList.contains('index')) {
    const limitClass = [...block.classList].find((c) => /^limit-\d+$/.test(c));
    const limit = limitClass ? Number(limitClass.slice(6)) : (i || 6);
    topUp(block, grid, limit);
  }

  import('../../scripts/aos.js')
    .then((m) => m.default(block))
    .catch(() => {});
}
