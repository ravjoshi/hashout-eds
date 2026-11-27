/**
 * footer — the hashouttech.com site footer, recreated from the gated prototype chrome
 * (stardust/prototypes/canon.css § site footer).
 *
 * Authored in the /footer document (sections, default content only), classified by content:
 *   - intro: a section with a heading and no list/image (the closing statement)
 *   - columns: a section with a link list and no image (optional heading = column title;
 *     a list without a heading continues the previous column under an empty title)
 *   - logos: the first image section (home link with the logo, partner badge)
 *   - certs: the next image section without a list (certification badges)
 *   - legal: the section holding the policy link list and the linked social icons
 */

function el(tag, className) {
  const e = document.createElement(tag);
  if (className) e.className = className;
  return e;
}

function wrapNode(node, className) {
  const w = el('div', className);
  if (node) w.append(node);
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

const isMedia = (n) => n.matches('picture, img') || !!n.querySelector('picture, img');

function sectionNodes(section) {
  const out = [];
  [...section.children].forEach((child) => {
    if (child.matches('.default-content-wrapper, div:not([class])')) out.push(...child.children);
    else out.push(child);
  });
  return out;
}

async function loadFooter(block) {
  if (block.querySelector(':scope > div > div > *')) {
    return [...block.children].map((row) => row.firstElementChild || row);
  }
  const meta = document.head.querySelector('meta[name="footer"]');
  const path = meta ? new URL(meta.content, window.location).pathname : '/footer';
  const { loadFragment } = await import('../fragment/fragment.js');
  const fragment = await loadFragment(path);
  return fragment ? [...fragment.children] : [];
}

export default async function decorate(block) {
  const sections = await loadFooter(block);
  if (!sections.length) return;

  const footer = el('div', 'site-footer');
  const intro = el('div', 'site-footer-intro');
  const explore = el('div', 'site-footer-explore');
  const columns = el('div', 'site-footer-columns');
  explore.append(columns);
  const base = el('div', 'site-footer-base');
  const brand = el('div', 'site-footer-brand');
  const logos = el('div', 'site-footer-logos');
  const certs = el('div', 'site-footer-certs');
  const certsWide = el('div', 'site-footer-certs site-footer-certs-wide');
  const legal = el('div', 'site-footer-legal');
  const policies = el('div', 'site-footer-policies');
  const social = el('div', 'site-footer-social');
  const leftovers = [];
  let imageSections = 0;

  sections.forEach((section) => {
    const nodes = sectionNodes(section);
    const list = nodes.find((n) => n.matches('ul, ol'));
    const media = nodes.some((n) => isMedia(n));
    if (list && media) {
      // legal: policies list + linked social icons
      list.classList.add('site-footer-policy-list');
      policies.append(list);
      nodes.filter((n) => n !== list).forEach((n) => {
        if (isMedia(n)) social.append(wrapNode(n, 'site-footer-social-item'));
        else leftovers.push(n);
      });
    } else if (list) {
      const col = el('div', 'site-footer-column');
      const heading = nodes.find((n) => n.matches('h1, h2, h3, h4, h5, h6'));
      col.append(wrapNode(heading || null, 'site-footer-heading'));
      nodes.filter((n) => n !== heading).forEach((n) => {
        if (n.matches('ul, ol')) n.classList.add('site-footer-list');
        col.append(n);
      });
      columns.append(col);
    } else if (media) {
      imageSections += 1;
      const target = imageSections === 1 ? logos : certsWide;
      nodes.forEach((n) => {
        if (!isMedia(n)) {
          leftovers.push(n);
          return;
        }
        if (target === certsWide) {
          target.append(wrapNode(n, 'site-footer-cert'));
          certs.append(wrapNode(stripInstrumentation(n.cloneNode(true)), 'site-footer-cert'));
        } else {
          const home = n.querySelector('a');
          if (home && !home.textContent.trim()) home.setAttribute('aria-label', 'Home');
          target.append(wrapNode(n, 'site-footer-logo'));
        }
      });
    } else if (nodes.length) {
      nodes.forEach((n) => {
        // presentation refinement (EW2): the statement's bare text runs move into spans,
        // as on the source (<span>…</span><strong>…</strong><span>…</span>)
        [...n.childNodes].filter((t) => t.nodeType === 3 && t.textContent.trim()).forEach((t) => {
          const span = el('span');
          t.replaceWith(span);
          span.append(t);
        });
        intro.append(wrapNode(n, 'site-footer-title'));
      });
    }
  });

  intro.append(el('div'));
  brand.append(logos, certs);
  legal.append(policies, social);
  base.append(brand, legal, certsWide);
  if (leftovers.length) {
    const rest = el('div', 'site-footer-rest');
    rest.append(...leftovers);
    base.append(rest);
  }
  footer.append(intro, explore, base);
  block.replaceChildren(footer);
}
