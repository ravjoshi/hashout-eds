/**
 * team — people carousel (live OurLeadership): a heading over a horizontally scrolling track
 * of profile cards that bleeds to the right edge of the viewport. Each card links to the
 * person's profile: portrait on a soft backdrop (zooms and swaps backdrop on hover), name,
 * role with a LinkedIn mark, and the "schedule a call" pill (bottom of the card below 768 px;
 * a hover pill beside the portrait from 768 px). Variant `nav` adds the Previous / Next
 * controls (the track scrolls by 350 px; each control is disabled at its end of the track).
 * Schema: stardust/eds-schema/careers.json (section team). Decode tier: template-slotted
 * head + reconstructive cards.
 *
 * Authoring rows (classified by content, never by index):
 *   - head row: the heading text (no picture)
 *   - card rows: the portrait picture, the name <p> (linked to the profile), the role <p>,
 *     optionally the call-to-action <p> ("SCHEDULE A CALL")
 * EW6: the name's link gives the card its href and is unwrapped inside the card <a>.
 * EW7: no <button> hosts authored text — the pills are styled <span>s. EW4: the hover pill
 * is a stripped, aria-hidden presentational clone of the authored call to action.
 */

function el(tag, className, attrs = {}) {
  const n = document.createElement(tag);
  if (className) n.className = className;
  Object.entries(attrs).forEach(([k, v]) => n.setAttribute(k, v));
  return n;
}

function wrapNode(node, className) {
  const w = el('div', className);
  w.append(node);
  return w;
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

const base = () => `${window.hlx?.codeBasePath || ''}/blocks/team`;
const icon = (file, alt, size) => el('img', '', {
  src: `${base()}/${file}`, alt, width: size, height: size, loading: 'lazy',
});
const hasPic = (n) => n.matches('picture, img') || !!n.querySelector('picture, img');

function isExternal(href) {
  try {
    return new URL(href, window.location.href).origin !== window.location.origin;
  } catch (e) {
    return false;
  }
}

function buildCard(nodes) {
  const pic = nodes.find(hasPic);
  const texts = nodes.filter((n) => n !== pic && n.textContent.trim());
  const link = texts.map((n) => (n.matches('a') ? n : n.querySelector('a'))).find(Boolean);
  const href = link ? link.getAttribute('href') : '';
  const card = el(href ? 'a' : 'div', 'team-card');
  if (href) {
    card.setAttribute('href', href);
    if (isExternal(href)) {
      card.setAttribute('target', '_blank');
      card.setAttribute('rel', 'noopener noreferrer');
    }
  }
  if (link) link.replaceWith(...link.childNodes);
  const [name, role, ...ctas] = texts;
  const media = el('div', 'team-card-media');
  if (pic) media.append(pic);
  const info = el('div', 'team-card-info');
  if (name) info.append(wrapNode(name, 'team-card-name'));
  const roleRow = el('div', 'team-card-role-row');
  if (role) roleRow.append(wrapNode(role, 'team-card-role'));
  const li = el('button', 'team-card-li', {
    type: 'button',
    'aria-label': `${name ? name.textContent.trim() : ''} on LinkedIn`,
  });
  li.append(icon('linkedin.png', 'LinkedIn', '36'));
  roleRow.append(li);
  info.append(roleRow);
  if (ctas.length) {
    const hover = el('div', 'team-card-hover', { 'aria-hidden': 'true' });
    const pill = el('span', 'team-card-schedule team-card-schedule-pill');
    pill.append(icon('phone.png', '', '20'));
    ctas.forEach((c) => pill.append(stripInstrumentation(c.cloneNode(true))));
    hover.append(pill);
    card.append(hover);
    const mobile = el('div', 'team-card-mobile-cta');
    // EW7: a styled span (role=button, as the live control) hosts the authored text
    const btn = el('span', 'team-card-schedule', { role: 'button' });
    btn.append(...ctas, icon('phone.png', 'Phone', '20'));
    mobile.append(btn);
    info.append(mobile);
  }
  card.append(media, info);
  return card;
}

function wireNav(track, prev, next) {
  const STEP = 350; // live OurLeadership: scrollBy +/-350 px per click at every width
  const sync = () => {
    const max = track.scrollWidth - track.clientWidth;
    const atStart = track.scrollLeft <= 1;
    const atEnd = track.scrollLeft >= max - 1;
    [[prev, atStart], [next, atEnd]].forEach(([btn, off]) => {
      btn.classList.toggle('is-disabled', off);
      btn.disabled = off;
    });
  };
  prev.addEventListener('click', () => track.scrollBy({ left: -STEP }));
  next.addEventListener('click', () => track.scrollBy({ left: STEP }));
  track.addEventListener('scroll', sync, { passive: true });
  window.addEventListener('resize', sync);
  sync();
  // the section is hidden while it loads and images settle the track width: re-sync on size
  if (window.ResizeObserver) {
    const ro = new ResizeObserver(sync);
    ro.observe(track);
    [...track.children].forEach((slot) => ro.observe(slot));
  }
}

export default function decorate(block) {
  if (block.querySelector(':scope > .team-head')) return;
  const head = el('div', 'team-head');
  const heading = el('div', 'team-heading', { 'data-aos': 'fade-up' });
  const breakout = el('div', 'team-breakout');
  const track = el('div', 'team-track', { 'data-aos': 'fade-up' });
  [...block.children].forEach((row) => {
    const nodes = rowNodes(row);
    if (!nodes.length) return;
    if (!nodes.some(hasPic)) {
      heading.append(...nodes.filter((n) => n.textContent.trim()));
      return;
    }
    track.append(wrapNode(buildCard(nodes), 'team-slot'));
  });
  head.append(heading);
  breakout.append(track);
  block.replaceChildren(head, breakout);

  if (block.classList.contains('nav')) {
    const nav = el('div', 'team-nav');
    const prev = el('button', 'team-nav-btn', { type: 'button', 'aria-label': 'Previous leaders' });
    prev.append(icon('previous-button.svg', 'PreviousIcon', '56'));
    const next = el('button', 'team-nav-btn', { type: 'button', 'aria-label': 'Next leaders' });
    next.append(icon('next-button.svg', 'NextIcon', '56'));
    nav.append(prev, next);
    head.append(nav);
    wireNav(track, prev, next);
  }

  import('../../scripts/aos.js')
    .then((m) => m.default(block))
    .catch(() => {});
}
