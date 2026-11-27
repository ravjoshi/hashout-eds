/**
 * contact-us — contact block (live ContactUs + ContactForm): a white card with the title
 * (gradient lead words), lead copy, address and e-mail rows on the left and the contact form
 * (fields, consent checkboxes, submit) on the right, over the banner background.
 * Source: stardust/prototypes/campaign-lavacon-2026-proposed.html (.contact-us), also
 * lets-talk. Decode tier: template-slotted (fixed composition).
 *
 * Authoring rows (classified by content, never by index):
 *   - intro: the title heading (<strong> = gradient words) + lead <p>
 *   - address: icon picture + text <p>s; a <p> ending in ":" starts a new address group
 *   - e-mail: icon picture + a <p> holding an e-mail address
 *   - form: a <ul> of fields (one item per field, its text is the placeholder; "message" makes
 *     a textarea, "e-mail" an e-mail input), one <p> per consent checkbox, and the submit
 *     label <p><strong>
 *
 * Forms are interim tier (stardust/dynamic-features.md D-01, decision A-2): no intake endpoint
 * exists yet. Submit is refused while a required field (placeholder ending in *) is empty or
 * the form is empty, the honeypot is kept, and a valid submission is captured locally with an
 * explicit "no backend connected" status — unless page metadata `form-endpoint` names one.
 *
 * @ew-exempt placeholder — the field list items are read into the inputs' placeholders (the
 *   live controls carry the text as placeholder, not as copy)
 */

function el(tag, className, attrs = {}) {
  const n = document.createElement(tag);
  if (className) n.className = className;
  Object.entries(attrs).forEach(([k, v]) => n.setAttribute(k, v));
  return n;
}

function wrap(node, className) {
  const w = el('div', className);
  w.append(node);
  return w;
}

function rowNodes(row) {
  const out = [];
  [...row.children].forEach((cell) => {
    const kids = [...cell.children];
    if (kids.length) out.push(...kids);
    else if (cell.textContent.trim()) {
      // HARNESS-ONLY fallback (EW5): wrap the existing text nodes, never copy them
      const p = document.createElement('p');
      p.append(...cell.childNodes);
      out.push(p);
    }
  });
  return out;
}

const isHeading = (n) => n.matches('h1, h2, h3, h4, h5, h6');
const media = (n) => (n.matches('picture, img') ? n : n.querySelector('picture, img'));
const boldOnly = (n) => {
  const s = n.querySelector('strong, b');
  return !!s && s.textContent.trim() === n.textContent.trim();
};
const KNOWN = [[/e-?mail/i, 'email'], [/company/i, 'company'], [/message/i, 'message'],
  [/name/i, 'name'], [/terms|privacy/i, 'agreeTerms'], [/up to date|updated/i, 'stayUpdated']];

function fieldName(label, used) {
  const known = KNOWN.find(([re, n]) => re.test(label) && !used.has(n));
  if (known) {
    used.add(known[1]);
    return known[1];
  }
  const words = label.replace(/\*/g, '').toLowerCase().match(/[a-z0-9]+/g) || ['field'];
  let name = words.slice(0, 3).map((w, i) => (i ? w[0].toUpperCase() + w.slice(1) : w)).join('');
  while (used.has(name)) name += '1';
  used.add(name);
  return name;
}

// Presentation refinement only (EW2): the live title sets the plain words in a span; the
// heading keeps its tag and text.
function titleRest(heading) {
  [...heading.childNodes].forEach((n) => {
    if (n.nodeType !== 3) return;
    const span = el('span', 'contact-us-title-rest');
    n.replaceWith(span);
    span.append(n);
  });
}

function honeypot() {
  const p = el('p', 'camp-hidden');
  const label = el('label');
  label.append('Don’t fill this out if you\'re human: ', el('input', '', {
    type: 'text', name: 'bot-field', tabindex: '-1', autocomplete: 'off',
  }));
  p.append(label);
  return p;
}

function wireSubmit(form, submit, status) {
  const send = () => (form.requestSubmit ? form.requestSubmit() : form.dispatchEvent(new Event('submit', { cancelable: true })));
  submit.addEventListener('click', send);
  submit.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      send();
    }
  });
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(form).entries());
    if (data['bot-field']) return;
    const missing = [...form.querySelectorAll('[data-required="true"]')]
      .filter((f) => !String(f.value || '').trim());
    form.querySelectorAll('[aria-invalid]').forEach((f) => f.removeAttribute('aria-invalid'));
    const filled = [...form.querySelectorAll('.camp-input')].some((f) => f.value.trim());
    if (missing.length || !filled) {
      const flag = missing.length ? missing : [...form.querySelectorAll('.camp-input')];
      flag.forEach((f) => f.setAttribute('aria-invalid', 'true'));
      status.textContent = 'Please fill in the required fields.';
      if (flag[0]) flag[0].focus();
      return;
    }
    delete data['bot-field'];
    const endpoint = document.head.querySelector('meta[name="form-endpoint"]')?.content;
    if (endpoint) {
      try {
        const resp = await fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ form: form.name, data }),
        });
        status.textContent = resp.ok ? 'Thank you. We will be in touch.' : 'Sending failed. Please try again.';
      } catch {
        status.textContent = 'Sending failed. Please try again.';
      }
      return;
    }
    try {
      const key = `form-capture:${form.name}`;
      const kept = JSON.parse(sessionStorage.getItem(key) || '[]');
      kept.push({ at: new Date().toISOString(), data });
      sessionStorage.setItem(key, JSON.stringify(kept));
    } catch {
      // storage unavailable: nothing to keep
    }
    status.textContent = 'No backend connected: your message was not sent.';
  });
}

function buildForm(nodes) {
  const form = el('form', 'contact-form', {
    name: 'contact', method: 'POST', 'aria-label': 'Contact Hashout', novalidate: '',
  });
  form.append(honeypot());
  const used = new Set();
  const ul = nodes.find((n) => n.matches('ul, ol'));
  [...ul.children].forEach((li) => {
    const label = li.textContent.trim();
    if (!label) return;
    let input;
    if (/message/i.test(label)) {
      input = el('textarea', 'camp-input camp-input-area', { rows: '6' });
    } else {
      input = el('input', 'camp-input', { type: /e-?mail/i.test(label) ? 'email' : 'text' });
    }
    input.name = fieldName(label, used);
    input.placeholder = label;
    input.setAttribute('aria-label', label);
    if (label.endsWith('*')) input.dataset.required = 'true';
    form.append(wrap(input, 'camp-field'));
  });
  const after = nodes.slice(nodes.indexOf(ul) + 1);
  const submitNode = [...after].reverse().find(boldOnly);
  const checks = el('div', 'contact-form-checks');
  after.filter((n) => n !== submitNode && n.textContent.trim()).forEach((n) => {
    const label = el('label', 'contact-form-check');
    label.append(el('input', 'camp-check', { type: 'checkbox', name: fieldName(n.textContent, used) }));
    label.append(wrap(n, 'contact-form-check-text'));
    checks.append(wrap(label, 'camp-field'));
  });
  if (checks.children.length) form.append(checks);
  const submit = el('div', 'camp-submit', { role: 'button', tabindex: '0' });
  if (submitNode) submit.append(submitNode);
  const status = el('p', 'contact-form-status', { role: 'status', 'aria-live': 'polite' });
  form.append(submit, status);
  wireSubmit(form, submit, status);
  return form;
}

function buildAddress(nodes) {
  const addr = el('div', 'contact-us-addr');
  const text = el('div', 'contact-us-addr-text');
  let group = null;
  nodes.forEach((n) => {
    if (media(n) && !n.textContent.trim()) {
      addr.append(wrap(n, 'contact-us-icon'));
      return;
    }
    if (!group || n.textContent.trim().endsWith(':')) {
      group = el('div', 'contact-us-addr-group');
      text.append(group);
    }
    group.append(n);
  });
  addr.append(text);
  return addr;
}

export default function decorate(block) {
  if (block.querySelector(':scope > .ho-container')) return;
  const intro = el('div', 'contact-us-intro');
  const contacts = el('div', 'contact-us-contacts');
  const right = el('div', 'contact-us-right');
  [...block.children].forEach((row) => {
    const nodes = rowNodes(row);
    if (!nodes.length) return;
    if (nodes.some(isHeading)) {
      nodes.forEach((n) => {
        if (isHeading(n)) {
          titleRest(n);
          intro.append(wrap(n, 'contact-us-title'));
        } else if (n.textContent.trim()) intro.append(wrap(n, 'contact-us-lead'));
      });
    } else if (nodes.some((n) => n.matches('ul, ol'))) {
      right.append(buildForm(nodes));
    } else if (nodes.some((n) => /\S+@\S+\.\S+/.test(n.textContent))) {
      const mail = el('div', 'contact-us-mail');
      nodes.forEach((n) => mail.append(media(n) && !n.textContent.trim() ? wrap(n, 'contact-us-icon') : n));
      contacts.append(mail);
    } else {
      contacts.prepend(buildAddress(nodes));
    }
  });
  const left = el('div', 'contact-us-left');
  left.append(intro);
  if (contacts.children.length) left.append(contacts);
  const grid = el('div', 'contact-us-grid');
  grid.append(left, right);
  const card = el('div', 'contact-us-card');
  card.append(grid);
  const aos = el('div', '', { 'data-aos': 'fade-up', 'data-aos-duration': '400' });
  aos.append(card);
  const container = el('div', 'ho-container ho-spacing ho-spacing-small');
  container.append(aos);
  block.replaceChildren(container);

  import('../../scripts/aos.js')
    .then((m) => m.default(block))
    .catch(() => {});
}
