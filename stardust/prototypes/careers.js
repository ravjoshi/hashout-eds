// careers.js — unique archetype (careers page) behaviour.
//  * Our Leadership: prev/next buttons scroll the card track by 350 px (live OurLeadership; smooth scroll from CSS),
//    each button is disabled (class + attribute) at its end of the track.
//  * Open positions: D-04 careers-jobs is data-fed — the authored rows are the captured snapshot (failure fallback);
//    the public Keka feed (CORS *) refreshes them when its list differs. Location falls back to "Remote" when Keka
//    lists no location (live JobCard behaviour, verified against the captured state).
document.querySelectorAll('.team').forEach((root) => {
  const track = root.querySelector('.team__track');
  const [prev, next] = root.querySelectorAll('.team__nav-btn');
  if (!track || !prev || !next) return;
  const STEP = 350; // live OurLeadership: scrollBy ±350 px per click at every width (observed 1440 and 360)
  const sync = () => {
    const max = track.scrollWidth - track.clientWidth;
    const atStart = track.scrollLeft <= 1;
    const atEnd = track.scrollLeft >= max - 1;
    [[prev, atStart], [next, atEnd]].forEach(([btn, off]) => {
      btn.classList.toggle('is-disabled', off);
      btn.disabled = off;
    });
  };
  prev.addEventListener('click', () => track.scrollBy({ left: -STEP }));
  next.addEventListener('click', () => track.scrollBy({ left: STEP }));
  track.addEventListener('scroll', sync, { passive: true });
  window.addEventListener('resize', sync);
  sync();
});

// Gallery: a click on the video card opens a fixed overlay with the autoplaying video and a close button
// (live Gallery modal, observed after the Play click).
document.querySelectorAll('.car-gallery__card[data-video]').forEach((card) => {
  const body = card.closest('.car-gallery__body');
  card.addEventListener('click', () => {
    if (body.querySelector('.car-video-modal')) return;
    const modal = document.createElement('div');
    modal.className = 'car-video-modal';
    modal.innerHTML = '<div class="car-video-modal__box"><button class="car-video-modal__close" type="button" aria-label="Close modal">'
      + '<svg fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path></svg></button>'
      + '<div class="car-video-modal__scroll"><video class="car-video-modal__video" controls autoplay>Your browser does not support the video tag.</video></div></div>';
    modal.querySelector('video').src = card.dataset.video;
    modal.querySelector('.car-video-modal__close').addEventListener('click', () => modal.remove());
    body.append(modal);
  });
});

const KEKA_JOBS = 'https://hashout.keka.com/careers/api/embedjobs/default/active/a9bb1e67-3506-4465-8d29-9542a0d1e631';
const KEKA_DETAIL = 'https://hashout.keka.com/careers/default/jobdetails/';
document.querySelectorAll('.jobs[data-jobs-source="keka"]').forEach(async (root) => {
  const grid = root.querySelector('.jobs__grid');
  if (!grid) return;
  let jobs;
  try {
    const res = await fetch(KEKA_JOBS, { headers: { accept: 'application/json' } });
    if (!res.ok) return;
    jobs = await res.json();
  } catch { return; }
  if (!Array.isArray(jobs) || !jobs.length) return;
  const rows = jobs.map((j) => ({
    title: String(j.title || ''),
    loc: `Location: ${(j.jobLocations && j.jobLocations[0] && j.jobLocations[0].name) || 'Remote'}`,
    href: `${KEKA_DETAIL}${j.id}`,
  }));
  const cells = [...grid.querySelectorAll('.jobs__cell')];
  const same = cells.length === rows.length && cells.every((c, i) => c.querySelector('.job-card__title').textContent === rows[i].title
    && c.querySelector('.job-card__loc').textContent === rows[i].loc && c.querySelector('a').href === rows[i].href);
  if (same) return;
  const tpl = cells[0];
  rows.forEach((r, i) => {
    let cell = cells[i];
    if (!cell) { cell = tpl.cloneNode(true); cell.removeAttribute('data-aos'); cell.removeAttribute('data-aos-delay'); grid.append(cell); }
    cell.querySelector('.job-card__title').textContent = r.title;
    cell.querySelector('.job-card__loc').textContent = r.loc;
    cell.querySelector('a').href = r.href;
  });
  cells.slice(rows.length).forEach((c) => c.remove());
});
