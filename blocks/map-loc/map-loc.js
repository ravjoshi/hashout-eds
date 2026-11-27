/**
 * map-loc — world map with a title (live MapLocation): centred heading over the full-width
 * map image; the map swaps to its narrow-screen rendition below 768 px.
 * Schema: stardust/eds-schema/about.json (section map-loc). Decode tier: template-slotted.
 *
 * Authoring (classified by content): the heading; the map picture; optionally a second
 * picture = the narrow-screen (< 768 px) rendition.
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

export default function decorate(block) {
  if (block.querySelector(':scope > .map-loc-inner')) return;
  const inner = el('div', 'map-loc-inner', { 'data-aos': 'fade-up', 'data-aos-duration': '600' });
  const title = el('div', 'map-loc-title');
  const media = el('div', 'map-loc-media');
  const pics = [];
  [...block.children].forEach((row) => {
    rowNodes(row).forEach((n) => {
      if (n.matches('picture, img') || n.querySelector('picture, img')) pics.push(n);
      else if (n.textContent.trim()) title.append(n);
    });
  });
  pics.forEach((p, i) => {
    let cls = 'map-loc-pic';
    if (pics.length > 1) cls += i === 0 ? ' map-loc-wide' : ' map-loc-narrow';
    media.append(el('div', cls, { 'data-aos': 'fade-up' }));
    media.lastChild.append(p);
  });
  if (title.children.length) inner.append(title);
  inner.append(media);
  block.replaceChildren(inner);

  import('../../scripts/aos.js')
    .then((m) => m.default(block))
    .catch(() => {});
}
