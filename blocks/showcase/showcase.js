/**
 * showcase — "how we build" feature showcase (live FeatureShowcase): centred head, a feature
 * graphic and feature cards. From 1024 px the cards sit in two staggered columns around the
 * graphic (odd cards left, even cards right, the right column offset); below 1024 px the
 * graphic sits above a horizontal snap carousel of the cards, resting with the second card
 * centred as on the live page. The authored nodes are MOVED into the layout on screen at
 * each breakpoint change; the hidden layout holds stripped clones (EW4).
 * Schema: stardust/eds-schema/index.json.
 * Decode tier: template-slotted head + reconstructive cards.
 *
 * Authoring rows (classified by content):
 *   - head row: <h2> title, lede <p>, the feature picture
 *   - card rows: <h3> title + <p> copy (one row per card)
 */

function stripInstrumentation(el) {
  el.querySelectorAll('[data-prose-index], [data-image-index]').forEach((n) => {
    n.removeAttribute('data-prose-index');
    n.removeAttribute('data-image-index');
  });
  el.removeAttribute('data-prose-index');
  el.removeAttribute('data-image-index');
  return el;
}

function div(className) {
  const n = document.createElement('div');
  n.className = className;
  return n;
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

function centreSecond(carousel) {
  let tries = 0;
  const run = () => {
    const slide = carousel.children[1];
    if (!slide || !carousel.isConnected) return;
    if (!carousel.clientWidth) {
      tries += 1;
      if (tries < 60) requestAnimationFrame(run);
      return;
    }
    const cRect = carousel.getBoundingClientRect();
    const sRect = slide.getBoundingClientRect();
    carousel.scrollLeft = sRect.left - cRect.left + carousel.scrollLeft
      - (carousel.clientWidth - slide.offsetWidth) / 2;
  };
  requestAnimationFrame(run);
}

export default function decorate(block) {
  const rows = [...block.children];
  if (!rows.length) return;
  const head = div('showcase-head');
  let picture = null;
  const cards = [];
  rows.forEach((row) => {
    const nodes = rowNodes(row);
    if (!nodes.length) return;
    const isCard = nodes.some((n) => n.matches('h3, h4')) && !nodes.some((n) => n.matches('h1, h2'));
    if (isCard) {
      const card = div('showcase-card');
      nodes.forEach((n) => {
        const m = media(n);
        if (m && !n.textContent.trim()) card.append(m);
        else card.append(n);
      });
      cards.push(card);
      return;
    }
    nodes.forEach((n) => {
      const m = media(n);
      if (m && !n.textContent.trim()) {
        if (!picture) picture = m;
        else head.append(n);
      } else if (n.matches('h1, h2, h3, h4, h5, h6')) {
        const t = div('showcase-title');
        t.append(n);
        head.append(t);
      } else {
        const d = div('showcase-desc');
        d.append(n);
        head.append(d);
      }
    });
  });

  const inner = div('showcase-inner');
  const graphic = div('showcase-graphic');
  const carousel = div('showcase-carousel');
  const slides = cards.map(() => {
    const s = div('showcase-slide');
    carousel.append(s);
    return s;
  });
  const grid = div('showcase-grid');
  const colA = div('showcase-col');
  const center = div('showcase-center');
  const colB = div('showcase-col showcase-col-offset');
  grid.append(colA, center, colB);
  inner.append(head, graphic, carousel, grid);
  block.setAttribute('data-aos', 'fade-up');
  block.replaceChildren(inner);

  const mq = window.matchMedia('(min-width: 1024px)');
  // The authored nodes live in the layout on screen; the hidden layout holds stripped
  // presentational clones (EW4), as the live page renders both.
  const place = () => {
    const desktop = mq.matches;
    const fill = (useClones) => cards.map((c) => (
      useClones ? stripInstrumentation(c.cloneNode(true)) : c));
    const gridCards = fill(!desktop);
    const slideCards = fill(desktop);
    colA.replaceChildren(...gridCards.filter((c, i) => i % 2 === 0));
    colB.replaceChildren(...gridCards.filter((c, i) => i % 2 === 1));
    slides.forEach((s, i) => s.replaceChildren(slideCards[i]));
    if (picture) {
      const clone = stripInstrumentation(picture.cloneNode(true));
      center.replaceChildren(desktop ? picture : clone);
      graphic.replaceChildren(desktop ? clone : picture);
    }
    if (!desktop) centreSecond(carousel);
  };
  place();
  mq.addEventListener('change', place);

  import('../../scripts/aos.js')
    .then((m) => m.default(block))
    .catch(() => {});
}
