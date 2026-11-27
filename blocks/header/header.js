/**
 * header — the hashouttech.com site header (sticky, white once scrolled), recreated from
 * the gated prototype chrome (stardust/prototypes/canon.css + canon.js).
 *
 * Authored in the /nav document (sections, default content only):
 *   1. brand: the home link holding the logo icon (:hashout-logo:)
 *   2. the primary navigation <ul>: a link item navigates; a text-only item is a
 *      mega-menu trigger whose panel is the next unused panel section (in order)
 *   3. tools: the CTA paragraph (<strong><a>TALK TO AN EXPERT</a></strong>)
 *   4..n. one panel section per trigger, in trigger order:
 *      - card grid: <h3><a href>Title</a></h3> [+ <p>subtitle</p>] [+ <p><img icon></p>]
 *      - image menu (has an <h2>): <p><img background></p> <h2>Title</h2> <p><img logo></p>
 *        <p>description</p>, then either cards (<h3>) or columns
 *        (<h4>COLUMN</h4> then <h5><a href>Item</a></h5> <p>description</p> …)
 * Behaviour (header contract): MENU toggles the mobile drawer (label MENU/CLOSE, overlay
 * closes it); a trigger opens its panel (one open at a time; the trigger toggles; Escape
 * closes); the header turns white once the page scrolls (scrollY > 0).
 *
 * @ew-exempt <button> MENU / CLOSE label — code text of the drawer toggle, not authored
 */

const DESKTOP = '(width >= 1300px)';

function wrapNode(node, className) {
  const w = document.createElement('div');
  w.className = className;
  if (node) w.append(node);
  return w;
}

function el(tag, className) {
  const e = document.createElement(tag);
  if (className) e.className = className;
  return e;
}

function stripInstrumentation(node) {
  node.querySelectorAll('[data-prose-index], [data-image-index]').forEach((n) => {
    n.removeAttribute('data-prose-index');
    n.removeAttribute('data-image-index');
  });
  node.removeAttribute('data-prose-index');
  node.removeAttribute('data-image-index');
  return node;
}

const isMedia = (n) => n && (n.matches('picture, img') || !!n.querySelector('picture, img'));
const firstLink = (n) => (n.matches('a') ? n : n.querySelector('a'));

function arrowSvg() {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('class', 'site-header-arrow');
  svg.setAttribute('width', '16');
  svg.setAttribute('height', '16');
  svg.setAttribute('viewBox', '0 0 16 16');
  svg.setAttribute('fill', 'none');
  svg.setAttribute('aria-hidden', 'true');
  const path = document.createElementNS(ns, 'path');
  path.setAttribute('d', 'M4 6L8 10L12 6');
  path.setAttribute('stroke', 'currentColor');
  path.setAttribute('stroke-width', '1.5');
  path.setAttribute('stroke-linecap', 'round');
  path.setAttribute('stroke-linejoin', 'round');
  svg.append(path);
  return svg;
}

/** every authored element of a section, wrappers expanded, in order */
function sectionNodes(section) {
  const out = [];
  [...section.children].forEach((child) => {
    if (child.matches('.default-content-wrapper, div:not([class])')) out.push(...child.children);
    else out.push(child);
  });
  return out;
}

/** a card-as-link (EW6): the heading's anchor becomes the card, its text stays in the h3 */
function buildCard(group, { tight = false } = {}) {
  const link = firstLink(group.heading);
  const card = el(link ? 'a' : 'div', 'menu-card');
  if (link) {
    card.href = link.getAttribute('href');
    link.replaceWith(...link.childNodes);
  }
  const row = el('div', tight ? 'menu-card-row menu-card-row-gap' : 'menu-card-row');
  const text = el('div', 'menu-card-text');
  text.append(wrapNode(group.heading, tight ? 'menu-card-title menu-card-title-tight' : 'menu-card-title'));
  group.texts.forEach((p) => text.append(wrapNode(p, 'menu-card-subtitle')));
  row.append(text);
  if (group.media) row.append(wrapNode(group.media, 'menu-card-icon'));
  card.append(row);
  return card;
}

function buildCards(nodes, tight) {
  const groups = [];
  nodes.forEach((n) => {
    if (n.matches('h3')) groups.push({ heading: n, texts: [], media: null });
    else if (groups.length && isMedia(n)) groups[groups.length - 1].media = n;
    else if (groups.length) groups[groups.length - 1].texts.push(n);
  });
  const grid = el('div', tight ? 'submenu-grid submenu-grid-rows' : 'submenu-grid');
  groups.forEach((g) => grid.append(buildCard(g, { tight })));
  return grid;
}

function buildColumns(nodes) {
  const cols = [];
  nodes.forEach((n) => {
    if (n.matches('h4')) {
      cols.push({ heading: n, items: [] });
    } else if (cols.length && n.matches('h5')) {
      cols[cols.length - 1].items.push({ title: n, descs: [] });
    } else if (cols.length) {
      const { items } = cols[cols.length - 1];
      if (items.length) items[items.length - 1].descs.push(n);
    }
  });
  const grid = el('div', 'sub-items');
  grid.style.setProperty('--sub-items-cols', String(cols.length || 1));
  cols.forEach((c) => {
    const col = el('div', 'sub-items-col');
    col.append(wrapNode(c.heading, 'sub-items-heading'));
    const list = el('div', 'sub-items-list');
    c.items.forEach((it) => {
      const link = firstLink(it.title);
      const item = el(link ? 'a' : 'div', 'sub-item');
      if (link) {
        item.href = link.getAttribute('href');
        link.replaceWith(...link.childNodes);
      }
      item.append(wrapNode(it.title, 'sub-item-title'));
      it.descs.forEach((d) => item.append(wrapNode(d, 'sub-item-desc')));
      list.append(item);
    });
    col.append(list);
    grid.append(col);
  });
  return grid;
}

function buildPanel(section, id) {
  const nodes = sectionNodes(section);
  const panel = el('div', 'submenu');
  panel.id = id;
  const title = nodes.find((n) => n.matches('h2'));
  const firstItem = nodes.findIndex((n) => n.matches('h3, h4'));
  const head = firstItem < 0 ? nodes : nodes.slice(0, firstItem);
  const body = firstItem < 0 ? [] : nodes.slice(firstItem);
  const scroll = el('div', 'submenu-scroll');
  const hasColumns = body.some((n) => n.matches('h4'));
  scroll.append(hasColumns ? buildColumns(body) : buildCards(body, !!title));

  if (!title) {
    // leftovers (anything authored before the first card) stay visible above the grid
    const box = el('div', 'submenu-box');
    head.forEach((n) => box.append(n));
    box.append(scroll);
    panel.append(box);
    return panel;
  }

  const media = head.filter((n) => isMedia(n));
  const texts = head.filter((n) => n !== title && !isMedia(n));
  const menu = el('div', 'image-menu');
  const left = el('div', 'image-menu-left');
  if (media[0]) left.append(wrapNode(media[0], 'image-menu-bg'));
  const content = el('div', 'image-menu-content');
  content.append(wrapNode(title, 'image-menu-title'));
  const logo = media[1] || null;
  const logoWide = wrapNode(logo, 'image-menu-logo-wide');
  content.append(logoWide);
  const mobile = el('div', 'image-menu-mobile');
  const descWide = el('div', 'image-menu-desc-wide');
  texts.forEach((p) => {
    mobile.append(wrapNode(stripInstrumentation(p.cloneNode(true)), 'image-menu-desc'));
    descWide.append(p);
  });
  if (logo) mobile.append(wrapNode(stripInstrumentation(logo.cloneNode(true)), 'image-menu-logo'));
  content.append(mobile, descWide);
  left.append(content);
  const right = el('div', 'image-menu-right');
  right.append(scroll);
  menu.append(left, right);
  panel.append(menu);
  return panel;
}

function ctaButton(p) {
  const a = p.querySelector('a');
  if (!a) return p;
  a.classList.remove('button', 'primary', 'secondary', 'accent');
  a.classList.add('btn-primary');
  const glow = el('span', 'btn-primary-glow');
  glow.setAttribute('aria-hidden', 'true');
  glow.append(el('span'), el('span'), el('span'));
  const label = el('span', 'btn-primary-label');
  const inner = el('span');
  inner.append(...a.childNodes);
  label.append(inner);
  a.append(glow, label);
  return p;
}

async function loadNav(block) {
  // harness / inline authoring: the rows are already in the block
  if (block.querySelector(':scope > div > div > *')) {
    return [...block.children].map((row) => row.firstElementChild || row);
  }
  const meta = document.head.querySelector('meta[name="nav"]');
  const navPath = meta ? new URL(meta.content, window.location).pathname : '/nav';
  const { loadFragment } = await import('../fragment/fragment.js');
  const fragment = await loadFragment(navPath);
  return fragment ? [...fragment.children] : [];
}

export default async function decorate(block) {
  const sections = await loadNav(block);
  if (!sections.length) return;
  const [brandSection, navSection, toolsSection, ...panelSections] = sections;

  const header = el('div', 'site-header');
  header.id = 'site-header';

  // brand
  const logo = el('div', 'site-header-logo');
  if (brandSection) {
    sectionNodes(brandSection).forEach((n) => logo.append(n));
    const home = logo.querySelector('a');
    if (home && !home.textContent.trim()) home.setAttribute('aria-label', 'Home');
  }

  // navigation
  const nav = el('nav', 'site-header-nav');
  nav.id = 'primary-navigation';
  nav.setAttribute('aria-label', 'Primary navigation');
  const list = navSection ? navSection.querySelector('ul') : null;
  const triggers = [];
  if (list) {
    list.classList.add('site-header-list');
    let panelIndex = 0;
    [...list.children].forEach((li, i) => {
      li.classList.add('site-header-item');
      li.querySelectorAll(':scope > p').forEach((p) => p.replaceWith(...p.childNodes));
      const link = li.querySelector(':scope > a');
      if (link) {
        link.classList.add('site-header-link');
        return;
      }
      const btn = el('button', 'site-header-link');
      btn.type = 'button';
      btn.setAttribute('aria-expanded', 'false');
      const label = el('span');
      label.append(...li.childNodes);
      btn.append(label, arrowSvg());
      li.append(btn);
      const section = panelSections[panelIndex];
      panelIndex += 1;
      if (section) {
        const panel = buildPanel(section, `submenu-${i + 1}`);
        btn.setAttribute('aria-controls', panel.id);
        li.append(panel);
      }
      triggers.push(btn);
    });
    nav.append(list);
  }

  // tools: the CTA, once in the drawer (presentational clone) and once on the bar
  const cta = el('div', 'site-header-cta');
  const mobileCta = el('div', 'site-header-mobile-cta');
  const ctaPara = toolsSection ? sectionNodes(toolsSection).find((n) => n.querySelector('a')) : null;
  if (ctaPara) {
    ctaButton(ctaPara);
    mobileCta.append(stripInstrumentation(ctaPara.cloneNode(true)));
    cta.append(ctaPara);
  }
  nav.append(mobileCta);

  const menu = el('button', 'site-header-menu');
  menu.type = 'button';
  menu.setAttribute('aria-label', 'Toggle mobile menu');
  menu.setAttribute('aria-controls', 'primary-navigation');
  menu.setAttribute('aria-expanded', 'false');
  menu.textContent = 'MENU';

  header.append(logo, nav, cta, menu);
  block.replaceChildren(header);

  // behaviour — scroll state
  const onScroll = () => header.classList.toggle('is-scrolled', window.scrollY > 0);
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // submenus: one open at a time, the trigger toggles
  const close = (btn) => {
    btn.closest('li').classList.remove('is-open');
    btn.setAttribute('aria-expanded', 'false');
  };
  const closeAll = () => triggers.forEach((b) => b.getAttribute('aria-expanded') === 'true' && close(b));
  triggers.forEach((btn) => btn.addEventListener('click', () => {
    if (btn.getAttribute('aria-expanded') === 'true') {
      close(btn);
      return;
    }
    closeAll();
    btn.closest('li').classList.add('is-open');
    btn.setAttribute('aria-expanded', 'true');
  }));

  // mobile drawer
  let overlay = null;
  const setDrawer = (open) => {
    nav.classList.toggle('is-open', open);
    header.classList.toggle('menu-open', open);
    menu.setAttribute('aria-expanded', String(open));
    menu.textContent = open ? 'CLOSE' : 'MENU';
    if (open && !overlay) {
      overlay = el('div', 'site-header-overlay');
      overlay.addEventListener('click', () => {
        setDrawer(false);
        closeAll();
      });
      header.prepend(overlay);
    } else if (!open && overlay) {
      overlay.remove();
      overlay = null;
    }
  };
  menu.addEventListener('click', () => setDrawer(!nav.classList.contains('is-open')));

  window.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    const open = triggers.find((b) => b.getAttribute('aria-expanded') === 'true');
    if (open) {
      close(open);
      open.focus();
    } else if (nav.classList.contains('is-open') && !window.matchMedia(DESKTOP).matches) {
      setDrawer(false);
      menu.focus();
    }
  });
  window.matchMedia(DESKTOP).addEventListener('change', (mq) => {
    if (mq.matches && nav.classList.contains('is-open')) setDrawer(false);
  });
}
