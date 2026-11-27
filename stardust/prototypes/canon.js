// canon.js — chrome behaviour lifted from the live header (Header component):
//  * header turns white once the page scrolls (Header_scrolled when window.scrollY > 0)
//  * MENU toggles the mobile drawer (label MENU/CLOSE, white header, overlay that closes it)
//  * nav triggers open their submenu, rendered on demand from <template> (one open at a time; the trigger toggles)
(() => {
  const header = document.getElementById('site-header');
  if (!header) return;
  const onScroll = () => header.classList.toggle('is-scrolled', window.scrollY > 0);
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  const menu = header.querySelector('.site-header__menu');
  const nav = header.querySelector('.site-header__nav');
  let overlay = null;
  const setDrawer = (open) => {
    nav.classList.toggle('is-open', open);
    header.classList.toggle('menu-open', open);
    menu.setAttribute('aria-expanded', String(open));
    menu.textContent = open ? 'CLOSE' : 'MENU';
    if (open && !overlay) {
      overlay = document.createElement('div');
      overlay.className = 'site-header__overlay';
      overlay.addEventListener('click', () => { setDrawer(false); closeAll(); });
      header.before(overlay);
    } else if (!open && overlay) { overlay.remove(); overlay = null; }
  };
  if (menu && nav) menu.addEventListener('click', () => setDrawer(!nav.classList.contains('is-open')));

  const triggers = [...header.querySelectorAll('[data-submenu]')];
  const close = (btn) => {
    const li = btn.closest('li');
    li.classList.remove('is-open');
    btn.setAttribute('aria-expanded', 'false');
    li.querySelector('.submenu')?.remove();
  };
  const closeAll = () => triggers.forEach((b) => b.getAttribute('aria-expanded') === 'true' && close(b));
  triggers.forEach((btn) => btn.addEventListener('click', () => {
    if (btn.getAttribute('aria-expanded') === 'true') { close(btn); return; }
    closeAll();
    const tpl = document.getElementById(btn.dataset.submenu);
    btn.closest('li').append(tpl.content.cloneNode(true));
    btn.closest('li').classList.add('is-open');
    btn.setAttribute('aria-expanded', 'true');
  }));
})();

// Scroll entrances — the live site's AOS state machine (duration 400, ease-out, once: false, offset 100,
// anchor top-bottom): an element gets .aos-animate once the viewport bottom passes its top + 100 px,
// and loses it when scrolled back above that point.
(() => {
  const els = [...document.querySelectorAll('[data-aos]')];
  if (!els.length) return;
  Object.assign(document.body.dataset, { aosEasing: 'ease-out', aosDuration: '400', aosDelay: '0' });
  let marks = [];
  const measure = () => {
    marks = els.map((el) => {
      let top = 0; for (let n = el; n; n = n.offsetParent) top += n.offsetTop;
      return { el, at: top - window.innerHeight + 100 };
    });
  };
  const update = () => marks.forEach(({ el, at }) => el.classList.toggle('aos-animate', window.scrollY > at));
  els.forEach((el) => el.classList.add('aos-init'));
  measure(); update();
  window.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', () => { measure(); update(); });
  window.addEventListener('load', () => { measure(); update(); });
})();

// Accordion (FAQ): each item toggles on its own; the icon swaps plus.svg / close.svg (alt Open / Close),
// the panel opens max-height 0 -> 24rem with opacity, 300 ms ease-in-out.
document.querySelectorAll('.faq__item').forEach((item) => {
  const btn = item.querySelector('.faq__question');
  const icon = btn.querySelector('img');
  btn.addEventListener('click', () => {
    const open = item.classList.toggle('is-open');
    btn.setAttribute('aria-expanded', String(open));
    icon.src = `assets/media/${open ? 'close' : 'plus'}.svg`;
    icon.alt = open ? 'Close' : 'Open';
  });
});
