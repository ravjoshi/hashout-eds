// index.js — home behaviour lifted from the live page's components (BannerWithFeatureCards, FeatureShowcase,
// Accordion); only behaviour observed on the live page is implemented.
(() => {
  // Hero feature cards: one card rendered at a time, advancing every 10 s (setTimeout chain, P = 1e4),
  // paused while the pointer is over the stage; the dots select a card.
  const cards = [
    { media: 'Hashout_Gold_Partner_Hero_1200x900_535499b038.png', logo: 'Adobe_Gold_Solution_Partner_Logo_8e54b88582.png', logoAlt: 'Adobe Gold Solution Partner', text: 'Hashout is now a Gold Partner in the Adobe Digital Experience Partner Program.' },
    { media: 'cloud_software_group_5a7053de30.jpg', logo: 'Cloud_Software_Group_3bae77a28d.svg', logoAlt: 'cloud software group ', text: 'Four Cloud Software Group sites delivered on Adobe EDS in six weeks.' },
    { media: 'straumann_f1e714d973.jpg', logo: 'straumann_53fd1302c8.png', logoAlt: 'straumann ', text: 'Campaign experiences and a virtual trade show built to generate leads.' },
    { media: 'asian_paints_1_02d7d1b136.jpg', logo: 'ap_92c394a418.png', logoAlt: 'asian paints ', text: 'One B2B platform, unified across 6 global markets.' },
    { media: '03_motilal_oswal_4277995825.jpg', video: true, logo: 'motilal_oswal_92be421ef7.jpeg', logoAlt: 'motilal oswal ', text: '94% faster page loads, 95+ Lighthouse score across 5,000+ pages.' },
  ];
  const stage = document.querySelector('.hero__stage');
  if (stage) {
    const card = stage.querySelector('.hero__card');
    const dots = [...stage.querySelectorAll('.hero__dots button')];
    let index = 0; let timer = null; let remaining = 10000; let started = 0; let hover = false;
    const render = () => {
      const c = cards[index];
      card.setAttribute('aria-label', `${index + 1} of ${cards.length}`);
      card.querySelector('.hero__media').innerHTML = `<img src="assets/media/${c.media}" alt="Feature">${c.video ? '<button class="hero__play" type="button" aria-label="Play video"><img src="assets/media/play-button.svg" alt=""></button>' : ''}`;
      const logo = card.querySelector('.hero__logo img');
      logo.src = `assets/media/${c.logo}`; logo.alt = c.logoAlt;
      card.querySelector('.hero__text').textContent = c.text;
      dots.forEach((d, i) => { d.classList.toggle('is-active', i === index); d.setAttribute('aria-current', String(i === index)); });
    };
    const schedule = () => {
      clearTimeout(timer);
      if (hover) return;
      started = performance.now();
      timer = setTimeout(() => { index = (index + 1) % cards.length; remaining = 10000; render(); schedule(); }, remaining);
    };
    stage.addEventListener('pointerenter', () => { hover = true; clearTimeout(timer); remaining = Math.max(0, remaining - (performance.now() - started)); });
    stage.addEventListener('pointerleave', () => { hover = false; schedule(); });
    dots.forEach((d, i) => d.addEventListener('click', () => { index = i; remaining = 10000; render(); schedule(); }));
    schedule();
  }

  // Feature showcase mobile carousel: the live page rests with the second card centred.
  const car = document.querySelector('.showcase__carousel');
  if (car && getComputedStyle(car).display !== 'none') {
    const slide = car.children[1];
    if (slide) car.scrollLeft = slide.getBoundingClientRect().left - car.getBoundingClientRect().left + car.scrollLeft - (car.clientWidth - slide.offsetWidth) / 2;
  }
})();
