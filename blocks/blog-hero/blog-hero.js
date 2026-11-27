/**
 * blog-hero — the article (blog detail) banner: tag chips, the page <h1>, and the author
 * line (avatar, name, "date • n min read") over the light-blue band with its glow.
 * Recreates the gated prototype section .blog-hero
 * (stardust/prototypes/blog-why-your-tech-stack-needs-to-speak-two-language.css).
 * Decode tier: template-slotted (fixed composition).
 *
 * Authoring (rows classified by content, never by index):
 *   - text paragraphs BEFORE the heading = tags (one <p> per tag)
 *   - the <h1> = title
 *   - the picture/img = author avatar; the paragraphs AFTER the heading = author name
 *     (first) and the meta line "date • n min read" (rest)
 */

function wrapNode(node, className) {
  const w = document.createElement('div');
  w.className = className;
  if (node) w.append(node);
  return w;
}

// DA unwraps a lone <p> in a cell; wrap stray text nodes back into a <p> (moved, not copied).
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

export default function decorate(block) {
  if (block.querySelector(':scope > .blog-hero-content')) return;
  const nodes = [];
  block.querySelectorAll(':scope > div > div').forEach((cell) => nodes.push(...cellNodes(cell)));
  const heading = nodes.find((n) => n.matches('h1, h2'));
  const headIdx = nodes.indexOf(heading);

  const glow = document.createElement('div');
  glow.className = 'blog-hero-glow';
  glow.setAttribute('aria-hidden', 'true');
  const content = document.createElement('div');
  content.className = 'blog-hero-content';
  const tags = document.createElement('div');
  tags.className = 'blog-hero-tags';
  const author = document.createElement('div');
  author.className = 'blog-hero-author';
  const details = document.createElement('div');
  details.className = 'blog-hero-author-details';

  let avatar = null;
  let detailCount = 0;
  nodes.forEach((n, i) => {
    const media = n.matches('picture, img') ? n : n.querySelector('picture, img');
    if (media) {
      if (!avatar) avatar = wrapNode(n, 'blog-hero-avatar');
      else details.append(n);
    } else if (n === heading) {
      // the heading stays a direct child of the content column (CSS: .blog-hero h1)
    } else if (headIdx < 0 || i < headIdx) {
      tags.append(wrapNode(n, 'blog-hero-tag'));
    } else {
      const role = detailCount === 0 ? 'blog-hero-author-name' : 'blog-hero-author-meta';
      details.append(wrapNode(n, role));
      detailCount += 1;
    }
  });

  if (tags.children.length) content.append(tags);
  if (heading) content.append(wrapNode(heading, 'blog-hero-title'));
  if (avatar) author.append(avatar);
  if (details.children.length) author.append(details);
  if (author.children.length) content.append(author);
  block.replaceChildren(glow, content);
}
