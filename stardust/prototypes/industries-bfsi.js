// industries-bfsi.js — industry archetype behaviour, lifted from the live components' JS.
// 1. StackCards (live GSAP ScrollTrigger, pinDuration 3): the section (>=768) or the right panel (<768) pins for
//    3 x innerHeight (fixed while pinned, inside a spacer of pin height + 3 x innerHeight); card 0 rests at y = 72, card i (1..4) travels from
//    innerHeight + 100 to -((i - 2) * 36) while the scroll runs over [top + (i-1)*.75*vh, top + i*.75*vh].
(() => {
  const root = document.querySelector('[data-stack]');
  if (!root) return;
  const cards = [...root.querySelectorAll('[data-stack-card]')];
  const n = cards.length;
  if (!n) return;
  const mid = (n - 1) / 2;
  const rest = cards.map((_, i) => -((i - mid) * 36));
  const mq = window.matchMedia('(max-width: 767px)');
  const pinDuration = 3;
  const pins = { desk: [root, root.querySelector('[data-stack-pin]')], mob: [root.querySelector('[data-stack-pin-m]'), root.querySelector('[data-stack-panel]')] };
  const unpin = (el) => { Object.assign(el.style, { position: '', top: '', left: '', width: '', zIndex: '' }); };
  // GSAP pin: static before the start, position:fixed top 0 while pinned, then left at the end of its spacer.
  const pin = (spacer, el, vh) => {
    unpin(el);
    spacer.style.height = '';
    const r = spacer.getBoundingClientRect();
    const top = r.top + window.scrollY;
    const dist = pinDuration * vh;
    spacer.style.height = `${el.offsetHeight + dist}px`;
    const y = window.scrollY;
    if (y > top && y <= top + dist) Object.assign(el.style, { position: 'fixed', top: '0px', left: `${r.left}px`, width: `${r.width}px` });
    else if (y > top + dist) Object.assign(el.style, { position: 'relative', top: `${dist}px` });
    return top;
  };
  const update = () => {
    const vh = window.innerHeight;
    const [spacer, el] = mq.matches ? pins.mob : pins.desk;
    const [os, oe] = mq.matches ? pins.desk : pins.mob;
    unpin(oe); os.style.height = '';
    const top = pin(spacer, el, vh);
    const step = n > 1 ? pinDuration / (n - 1) : 0;
    cards.forEach((card, i) => {
      let y = rest[i];
      if (i > 0) {
        const start = top + (i - 1) * step * vh;
        const end = top + i * step * vh;
        const p = Math.min(1, Math.max(0, (window.scrollY - start) / (end - start)));
        y = (vh + 100) + (rest[i] - (vh + 100)) * p;
      }
      card.style.transform = `translate(0px, ${y}px)`;
      card.style.zIndex = String(n + i);
    });
  };
  update();
  window.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update);
  window.addEventListener('load', update);
})();

// 2. OurExpert character reveal (live useTextHighlight: chars, opacity .2 -> 1, stagger .02, duration .8,
//    scroll "top 80%" -> "bottom 30%", scrub 1.5 = the playhead eases (power3.out) to the scroll position over 1.5 s).
(() => {
  document.querySelectorAll('[data-char-reveal]').forEach((el) => {
    const chars = [];
    const text = el.textContent || '';
    el.textContent = '';
    text.split(/(\s+)/).forEach((part) => {
      if (/^\s+$/.test(part)) { el.append(part); return; }
      if (!part) return;
      const word = document.createElement('span');
      word.style.display = 'inline-block';
      for (const ch of part) {
        const s = document.createElement('span');
        s.textContent = ch;
        s.style.display = 'inline-block';
        word.append(s);
        chars.push(s);
      }
      el.append(word);
    });
    const total = 0.8 + 0.02 * (chars.length - 1);
    const paint = (progress) => {
      const t = progress * total;
      chars.forEach((s, i) => {
        const k = Math.min(1, Math.max(0, (t - 0.02 * i) / 0.8));
        s.style.opacity = String(Math.round((0.2 + 0.8 * k) * 10000) / 10000);
      });
    };
    const target = () => {
      const vh = window.innerHeight;
      const r = el.getBoundingClientRect();
      const top = r.top + window.scrollY;
      const start = top - 0.8 * vh;
      const end = top + r.height - 0.3 * vh;
      return Math.min(1, Math.max(0, (window.scrollY - start) / (end - start)));
    };
    let cur = 0; let from = 0; let to = 0; let t0 = 0; let raf = 0;
    const tick = (now) => {
      const k = Math.min(1, (now - t0) / 1500);
      cur = from + (to - from) * (1 - (1 - k) ** 3);
      paint(cur);
      raf = k < 1 ? requestAnimationFrame(tick) : 0;
    };
    const onScroll = () => {
      from = cur; to = target(); t0 = performance.now();
      if (!raf) raf = requestAnimationFrame(tick);
    };
    paint(0);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  });
})();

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

// 3. Client gallery orientation (live ClientBannerImageGallery: "vertical" only when innerWidth >= 1024, else
//    "horizontal"); the CSS swaps the layout at the same width, this keeps the viewport's aria-label in step.
(() => {
  const vp = document.querySelector('[data-gallery-label]');
  if (!vp) return;
  const set = () => vp.setAttribute('aria-label', `Client logos scrolling ${window.innerWidth >= 1024 ? 'vertical' : 'horizontal'}`);
  set();
  window.addEventListener('resize', set);
})();
