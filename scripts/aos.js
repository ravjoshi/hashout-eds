/**
 * Scroll entrances — the live site's AOS state machine (duration 400, ease-out,
 * once: false, offset 100, anchor top-bottom): an element gets .aos-animate once the
 * viewport bottom passes its top + 100px, and loses it when scrolled back above that point.
 * The paint lives in styles/styles.css ([data-aos] rules); blocks tag their elements with
 * data-aos (and optional data-aos-delay / data-aos-duration) and call observeAos(block).
 */
let observer;

function getObserver() {
  if (observer) return observer;
  observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      const { target, isIntersecting, boundingClientRect } = entry;
      if (isIntersecting) {
        target.classList.add('aos-animate');
      } else if (boundingClientRect.top > window.innerHeight - 100) {
        // below the trigger line again: reset, as AOS does with once: false
        target.classList.remove('aos-animate');
      }
    });
  }, { rootMargin: '0px 0px -100px 0px' });
  return observer;
}

/**
 * Observes every [data-aos] element inside root (root included).
 * @param {Element} root the block or section to scan
 */
export default function observeAos(root) {
  if (!root) return;
  const els = [...root.querySelectorAll('[data-aos]')];
  if (root.matches && root.matches('[data-aos]')) els.push(root);
  if (!els.length) return;
  if (!('IntersectionObserver' in window)) {
    els.forEach((el) => el.classList.add('aos-animate'));
    return;
  }
  const io = getObserver();
  els.forEach((el) => {
    el.classList.add('aos-init');
    io.observe(el);
  });
}
