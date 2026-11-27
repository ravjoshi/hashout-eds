/**
 * blog-article — the article (blog detail) card: a bordered, rounded white card with a
 * read-time header bar and the long-form article body.
 * Recreates the gated prototype section .blog-article
 * (stardust/prototypes/blog-why-your-tech-stack-needs-to-speak-two-language.css).
 * Decode tier: template-slotted (header bar + body slot).
 *
 * Authoring:
 *   - the block holds ONE row: the read-time label (e.g. "10 MIN READ")
 *   - the article body is DEFAULT CONTENT authored after the block in the same section
 *     (headings, paragraphs, lists, blockquotes, image paragraphs) plus any block placed
 *     among it (e.g. `table`); decorate() MOVES all of it into the card body, in order.
 *     Body content authored inside further block rows is accepted too (moved, in order).
 */

function cellNodes(cell) {
  const out = [];
  let loose = null;
  [...cell.childNodes].forEach((n) => {
    if (n.nodeType === Node.ELEMENT_NODE && !n.matches('a, strong, em, span, br, code')) {
      loose = null;
      out.push(n);
    } else if (n.nodeType === Node.ELEMENT_NODE || n.textContent.trim()) {
      if (!loose) {
        loose = document.createElement('p');
        out.push(loose);
      }
      loose.append(n);
    }
  });
  return out;
}

// Image paragraphs (a <p> holding only a picture) get the live image-wrapper frame (EW2:
// the class sits on a generated wrapper, the authored <p> moves into it).
function frameImages(body) {
  body.querySelectorAll(':scope > p').forEach((p) => {
    const pic = p.querySelector('picture, img');
    if (!pic || p.textContent.trim() || p.parentElement.classList.contains('blog-article-image')) {
      return;
    }
    const w = document.createElement('div');
    w.className = 'blog-article-image';
    p.replaceWith(w);
    w.append(p);
  });
}

// The article body is everything authored after the block in its section: default content
// wrappers and any block wrappers in between (e.g. a `table`), in order.
function adoptDefaultContent(block, body) {
  const wrapper = block.parentElement;
  const section = block.closest('.section');
  if (!wrapper || !section || wrapper.parentElement !== section) return;
  let next = wrapper.nextElementSibling;
  while (next) {
    const after = next.nextElementSibling;
    if (next.classList.contains('default-content-wrapper')) {
      body.append(...next.childNodes);
      next.remove();
    } else {
      body.append(next);
    }
    next = after;
  }
  frameImages(body);
}

export default function decorate(block) {
  let body = block.querySelector(':scope > .blog-article-body');
  if (body) {
    adoptDefaultContent(block, body);
    return;
  }
  const rows = [...block.children];
  const header = document.createElement('div');
  header.className = 'blog-article-header';
  body = document.createElement('div');
  body.className = 'blog-article-body';

  rows.forEach((row, i) => {
    const nodes = [];
    row.querySelectorAll(':scope > div').forEach((cell) => nodes.push(...cellNodes(cell)));
    if (i === 0 && nodes.length && nodes.every((n) => n.matches('p'))) {
      nodes.forEach((n) => {
        const w = document.createElement('div');
        w.className = 'blog-article-read-time';
        w.append(n);
        header.append(w);
      });
    } else {
      body.append(...nodes);
    }
  });

  block.replaceChildren(header, body);
  adoptDefaultContent(block, body);
}
