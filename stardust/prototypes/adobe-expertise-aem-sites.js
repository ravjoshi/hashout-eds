// adobe-expertise-aem-sites.js — program archetype behaviour, implemented from motion-observe evidence only.
// Impact carousel (live CarouselSlider): Next / Previous arrows and the dots move the centre slide; each item
// takes is-center / is-right / is-left (live CarouselSlider_center/right/left, transition all .5s), the active
// dot widens (w-6 opacity-50 -> w-12 opacity-100). No autoplay was observed on the live page.
document.querySelectorAll('.impact').forEach((root) => {
  const items = [...root.querySelectorAll('.impact__item')];
  const dots = [...root.querySelectorAll('.impact__dot')];
  const n = items.length;
  if (n < 2) return;
  let current = 0;
  const render = () => {
    items.forEach((item, i) => {
      const offset = (i - current + n) % n;
      item.classList.toggle('is-center', offset === 0);
      item.classList.toggle('is-right', offset === 1);
      item.classList.toggle('is-left', offset === n - 1 && n > 2);
      item.classList.toggle('is-hidden', offset > 1 && offset < n - 1);
    });
    dots.forEach((dot, i) => dot.classList.toggle('is-active', i === current));
  };
  const go = (i) => { current = (i + n) % n; render(); };
  root.querySelector('.impact__arrow--right')?.addEventListener('click', () => go(current + 1));
  root.querySelector('.impact__arrow--left')?.addEventListener('click', () => go(current - 1));
  dots.forEach((dot, i) => dot.addEventListener('click', () => go(i)));
});
