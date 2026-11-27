// campaign-lavacon-2026.js — campaign archetype behaviour.
//  * campaign header turns white once the page scrolls (Campaigneader_scrolled when window.scrollY > 0)
//  * custom listbox selects of the booking form (aria-haspopup="listbox"; options are authored rows)
//  * forms: interim tier per dynamic-features D-01/D-02 (A-2) — no backend connected, submit stays on the page
//  * testimonials (<768): one card at a time, a progress bar fills the active indicator, then the next card
//  * impact carousel (CarouselSlider): same class-state machine as the solution/program archetypes
(() => {
  const header = document.getElementById('camp-header');
  if (!header) return;
  const onScroll = () => header.classList.toggle('is-scrolled', window.scrollY > 0);
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
})();

document.querySelectorAll('.camp-select').forEach((sel) => {
  const btn = sel.querySelector('.camp-select__button');
  const value = sel.querySelector('.camp-select__value');
  const tpl = sel.querySelector('template');
  const placeholder = value.textContent;
  let list = null;
  const close = () => { list?.remove(); list = null; btn.setAttribute('aria-expanded', 'false'); };
  btn.addEventListener('click', () => {
    if (list) { close(); return; }
    document.querySelectorAll('.camp-select__button[aria-expanded="true"]').forEach((b) => b.click());
    list = document.createElement('ul');
    list.className = 'camp-select__list';
    list.setAttribute('role', 'listbox');
    list.setAttribute('aria-label', placeholder);
    list.append(tpl.content.cloneNode(true));
    list.querySelectorAll('li').forEach((li) => {
      li.setAttribute('aria-selected', String(li.textContent === value.textContent));
      li.addEventListener('click', () => {
        value.textContent = li.textContent;
        sel.classList.add('has-value');
        sel.dataset.value = li.textContent;
        close();
      });
    });
    sel.append(list);
    btn.setAttribute('aria-expanded', 'true');
  });
  document.addEventListener('click', (e) => { if (list && !sel.contains(e.target)) close(); });
});

document.querySelectorAll('form.camp-form, form.contact-form').forEach((form) => {
  form.addEventListener('submit', (e) => { e.preventDefault(); });
});

document.querySelectorAll('.testimonials').forEach((root) => {
  const cards = [...root.querySelectorAll('.testimonial-card')];
  const inds = [...root.querySelectorAll('.testimonials__ind')];
  const n = cards.length;
  if (n < 2) return;
  // live TestimonialSection: setInterval 100 ms, progress += 2.5 % → next card every 4 s (all widths; CSS shows it <768)
  let index = 0;
  let progress = 0;
  const render = () => {
    cards.forEach((c, i) => { c.classList.toggle('is-active', i === index); c.classList.toggle('is-inactive', i !== index); });
    inds.forEach((d, i) => {
      d.classList.toggle('is-active', i === index); d.classList.toggle('is-inactive', i !== index);
      let bar = d.querySelector('.testimonials__bar');
      if (i === index && !bar) { bar = document.createElement('div'); bar.className = 'testimonials__bar'; d.append(bar); }
      if (i !== index && bar) bar.remove();
      if (bar) bar.style.width = `${progress}%`;
    });
  };
  const go = (to) => { index = (to + n) % n; progress = 0; render(); };
  inds.forEach((d, i) => d.addEventListener('click', () => go(i)));
  const tick = () => {
    progress += 2.5;
    if (progress >= 100) { go(index + 1); return; }
    render();
  };
  // the live interval starts when React mounts the section (after hydration) — start ours on window load
  const startAutoplay = () => setInterval(tick, 100);
  if (document.readyState === 'complete') startAutoplay(); else window.addEventListener('load', startAutoplay, { once: true });
  render();
});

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
