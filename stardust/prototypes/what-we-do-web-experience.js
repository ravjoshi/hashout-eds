// what-we-do-web-experience.js — solution archetype behaviour (from motion-observe evidence).
// Impact carousel (CarouselSlider): no autoplay observed; Previous/Next and the dots move the active index;
// the item at index is center, index+1 right, index-1 left, the rest hidden (live class-state machine,
// 0.5s cubic-bezier(.25,.46,.45,.94) transitions in CSS); the active dot widens (w-12, opacity 1).
document.querySelectorAll('.impact').forEach((root) => {
  const items = [...root.querySelectorAll('.impact__item')];
  const dots = [...root.querySelectorAll('.impact__dot')];
  const n = items.length;
  if (n < 2) return;
  let index = 0;
  const render = () => {
    items.forEach((item, i) => {
      const rel = (i - index + n) % n;
      const state = rel === 0 ? 'is-center' : rel === 1 ? 'is-right' : rel === n - 1 ? 'is-left' : 'is-hidden';
      item.classList.remove('is-center', 'is-right', 'is-left', 'is-hidden');
      item.classList.add(state);
    });
    dots.forEach((d, i) => d.classList.toggle('is-active', i === index));
  };
  const go = (to) => { index = (to + n) % n; render(); };
  root.querySelector('.impact__arrow--left')?.addEventListener('click', () => go(index - 1));
  root.querySelector('.impact__arrow--right')?.addEventListener('click', () => go(index + 1));
  dots.forEach((d, i) => d.addEventListener('click', () => go(i)));
});
