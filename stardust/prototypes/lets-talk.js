// lets-talk.js — form archetype (contact page) behaviour.
//  * contact form: interim tier per dynamic-features D-01 (A-2) — no backend connected, submit stays on the page
//  * testimonials (<768): one card at a time, a progress bar fills the active indicator, then the next card
//    (live TestimonialSection: setInterval 100 ms, progress += 2.5 % → next card every 4 s) — copied from campaign-lavacon-2026.js
document.querySelectorAll('form.contact-form').forEach((form) => {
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
