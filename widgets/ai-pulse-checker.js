/**
 * ai-pulse-checker — AI-readiness URL checker (dynamic-features D-03, interim A-3).
 * POSTs {url} to <service>/api/analyze (the owner's Azure Container Apps service, the live
 * site's endpoint) and renders the category scores in the panel. On any failure it shows the
 * source's own error copy; it never fabricates results. The service only answers allowlisted
 * origins (CORS, A-3), so on the EDS hosts the scan reports the network error copy.
 * The endpoint can be overridden with the widget href query `?endpoint=<url>`.
 */
const SERVICE = 'https://hashout-ai-pulse-aca.blacksea-53a803a5.centralindia.azurecontainerapps.io';
const CATEGORIES = [
  ['seo', 'SEO Readiness'],
  ['geo', 'GEO Readiness'],
  ['accessibility', 'Accessibility'],
  ['bestPractices', 'Best Practices'],
];
const isObj = (v) => !!v && typeof v === 'object';
const isScore = (v) => typeof v === 'number' && Number.isFinite(v);

function parseUrl(value) {
  const v = value.trim();
  const u = new URL(/^[a-z][a-z\d+.-]*:/i.test(v) ? v : `https://${v}`);
  if (!['https:', 'http:'].includes(u.protocol) || !u.hostname.includes('.')
    || u.username || u.password) throw new Error('Invalid URL');
  return u;
}

function row(label, score) {
  const r = document.createElement('div');
  r.className = 'ai-pulse-row';
  const name = document.createElement('span');
  name.textContent = label;
  const track = document.createElement('div');
  track.className = 'ai-pulse-track';
  const bar = document.createElement('span');
  bar.style.width = `${score ?? 0}%`;
  track.append(bar);
  const value = document.createElement('strong');
  value.textContent = score === null ? 'N/A' : String(score);
  r.append(name, track, value);
  return r;
}

export default function decorate(widget) {
  const form = widget.querySelector('.ai-pulse-form');
  const input = widget.querySelector('.ai-pulse-input');
  const submit = widget.querySelector('.ai-pulse-submit');
  const status = widget.querySelector('.ai-pulse-error');
  const panel = widget.querySelector('.ai-pulse-panel');
  if (!form) return;
  const service = widget.dataset.endpoint || SERVICE;
  let busy = false;
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (busy) return;
    let target;
    try {
      target = parseUrl(input.value);
    } catch {
      status.textContent = 'Enter a valid public website URL, such as https://example.com.';
      return;
    }
    const ctrl = new AbortController();
    const timer = window.setTimeout(() => ctrl.abort(), 120000);
    busy = true;
    submit.disabled = true;
    form.setAttribute('aria-busy', 'true');
    status.textContent = '';
    try {
      if (!service) throw new Error('The analysis service is not configured. Please try again later.');
      const resp = await fetch(new URL('/api/analyze', service), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: target.href }),
        signal: ctrl.signal,
      });
      if (!resp.ok) {
        throw new Error(resp.status === 429
          ? 'Too many scans. Please wait a moment and try again.'
          : 'The analysis service could not complete your scan. Please try again.');
      }
      const data = await resp.json();
      if (!isObj(data) || !isScore(data.overallScore)) {
        throw new Error('The service returned an incomplete report. Please try again.');
      }
      const cats = CATEGORIES.filter(([k]) => isObj(data[k]) && isScore(data[k].score));
      if (!cats.length) throw new Error('The service returned no category scores. Please try again.');
      const title = panel.querySelector('.ai-pulse-panel-title');
      title.textContent = `${target.hostname} · ${data.overallScore}`;
      panel.replaceChildren(title, ...cats.map(([k, label]) => row(label, data[k].score)));
    } catch (err) {
      let msg = 'The scan failed. Please try again.';
      if (ctrl.signal.aborted) msg = 'The scan timed out. Please try again.';
      else if (err instanceof TypeError) {
        msg = 'Unable to reach the analysis service. Check your connection and try again.';
      } else if (err instanceof Error) msg = err.message;
      status.textContent = msg;
    } finally {
      window.clearTimeout(timer);
      busy = false;
      submit.disabled = false;
      form.removeAttribute('aria-busy');
    }
  });
}
