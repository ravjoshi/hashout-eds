/**
 * camp-hero — campaign hero (live CampaignContactForm + CampaignForm): a white card holding the
 * event pitch (heading, copy, a grey callout, date and venue rows) beside the booking form
 * (title, lead, fields, custom listbox selects, a consent checkbox and the submit), over a row
 * of highlight cards. Source: stardust/prototypes/campaign-lavacon-2026-proposed.html
 * (.camp-hero). Decode tier: template-slotted (fixed composition).
 *
 * Authoring rows (classified by content, never by index):
 *   - intro: the heading lines (<h1>, then <h2>s set as the same display heading;
 *     <strong> = gradient) + copy <p>s
 *   - callout: text <p>s, not all of them bold (bold lead line + question)
 *   - event: <p>s that start with an icon picture (date first, then the venue)
 *   - booking: title <p><strong>, lead <p>, a <ul> of fields (one item per field, its text is
 *     the placeholder; an item with a nested list is a select, the nested items its options),
 *     the consent <p>s (title, description), the submit label <p><strong> and optional note
 *     <p>s after it (a confirmation line shown under the submit)
 *   - highlights: <p>s that are all bold — one highlight card each
 *
 * Forms are interim tier (stardust/dynamic-features.md D-02, decision A-2): no intake endpoint
 * exists yet. Submit is refused while a required field (placeholder ending in *) is empty, the
 * honeypot is kept, and a valid submission is captured locally with an explicit "no backend
 * connected" status — unless page metadata `form-endpoint` names one (JSON POST).
 *
 * @ew-exempt placeholder — the field list items are read into the inputs' placeholders and the
 *   select options (the live controls carry the text as placeholder / option, not as copy)
 */

function el(tag, className, attrs = {}) {
  const n = document.createElement(tag);
  if (className) n.className = className;
  Object.entries(attrs).forEach(([k, v]) => n.setAttribute(k, v));
  return n;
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
const CHEVRON = '<svg class="camp-select-chev" fill="none" stroke="currentColor" viewBox="0 0 24 24" '
  + 'aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" '
  + 'd="M19 9l-7 7-7-7"></path></svg>';

function ownText(li) {
  return [...li.childNodes]
    .filter((c) => c.nodeType === 3 || (c.nodeType === 1 && !c.matches('ul, ol')))
    .map((c) => c.textContent).join('').trim();
}

const KNOWN = [[/e-?mail/i, 'email'], [/company/i, 'company'], [/message/i, 'message'],
  [/name/i, 'name'], [/time slot/i, 'timeSlot'], [/discuss|topic/i, 'discussionTopic']];

function fieldName(label, used) {
  const known = KNOWN.find(([re, n]) => re.test(label) && !used.has(n));
  if (known) {
    used.add(known[1]);
    return known[1];
  }
  const words = label.replace(/\*/g, '').toLowerCase().match(/[a-z0-9]+/g) || ['field'];
  let name = words.map((w, i) => (i ? w[0].toUpperCase() + w.slice(1) : w)).join('');
  while (used.has(name)) name += '1';
  used.add(name);
  return name;
}

function buildSelect(label, options, name) {
  const sel = el('div', 'camp-select', { 'data-name': name });
  const btn = el('button', 'camp-select-button', {
    type: 'button', 'aria-label': label, 'aria-expanded': 'false', 'aria-haspopup': 'listbox',
  });
  const value = el('span', 'camp-select-value');
  value.textContent = label;
  btn.append(value);
  btn.insertAdjacentHTML('beforeend', CHEVRON);
  const input = el('input', '', { type: 'hidden', name });
  if (label.trim().endsWith('*')) input.dataset.required = 'true';
  sel.append(btn, input);
  let list = null;
  const close = () => {
    if (list) list.remove();
    list = null;
    btn.setAttribute('aria-expanded', 'false');
  };
  btn.addEventListener('click', () => {
    if (list) {
      close();
      return;
    }
    document.querySelectorAll('.camp-select-button[aria-expanded="true"]').forEach((b) => b.click());
    list = el('ul', 'camp-select-list', { role: 'listbox', 'aria-label': label });
    options.forEach((opt) => {
      const li = el('li', '', { role: 'option', 'aria-selected': String(opt === input.value) });
      li.textContent = opt;
      li.addEventListener('click', () => {
        value.textContent = opt;
        input.value = opt;
        sel.classList.add('has-value');
        close();
      });
      list.append(li);
    });
    sel.append(list);
    btn.setAttribute('aria-expanded', 'true');
  });
  document.addEventListener('click', (e) => {
    if (list && !sel.contains(e.target)) close();
  });
  return sel;
}

function buildFields(ul, form) {
  const used = new Set();
  [...ul.children].forEach((li) => {
    const label = ownText(li);
    if (!label) return;
    const name = fieldName(label, used);
    const nested = li.querySelector('ul, ol');
    if (nested) {
      const options = [...nested.children].map((o) => o.textContent.trim()).filter(Boolean);
      form.append(buildSelect(label, options, name));
      return;
    }
    const field = el('div', 'camp-field');
    let input;
    if (/message/i.test(label)) {
      input = el('textarea', 'camp-input camp-input-area', { rows: '6' });
    } else {
      const type = /e-?mail/i.test(label) ? 'email' : 'text';
      input = el('input', 'camp-input', { type });
    }
    input.name = name;
    input.placeholder = label;
    input.setAttribute('aria-label', label);
    if (label.endsWith('*')) input.dataset.required = 'true';
    field.append(input);
    form.append(field);
  });
}

function honeypot() {
  const p = el('p', 'camp-hidden');
  const label = el('label');
  label.append("Don't fill this out if you're human: ", el('input', '', {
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
    const filled = Object.entries(data).some(([k, v]) => k !== 'bot-field' && String(v).trim());
    if (missing.length || !filled) {
      missing.forEach((f) => f.setAttribute('aria-invalid', 'true'));
      status.textContent = 'Please fill in the required fields.';
      const first = missing.find((f) => f.type !== 'hidden');
      if (first) first.focus();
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
    status.textContent = 'No backend connected: your request was not sent.';
  });
}

function buildForm(nodes) {
  const slot = el('div', 'camp-hero-slot');
  const form = el('form', 'camp-form', {
    name: 'campaign-contact-form', method: 'POST', 'aria-label': 'Request a Hashout consultation', novalidate: '',
  });
  const ulIndex = nodes.findIndex((n) => n.matches('ul, ol'));
  const before = nodes.slice(0, ulIndex);
  const after = nodes.slice(ulIndex + 1);
  before.forEach((n, i) => slot.append(
    (() => {
      const w = el('div', i === 0 && boldOnly(n) ? 'camp-hero-slot-title' : 'camp-hero-slot-lead');
      w.append(n);
      return w;
    })(),
  ));
  form.append(honeypot());
  buildFields(nodes[ulIndex], form);
  const submitNode = after.find(boldOnly);
  const cut = submitNode ? after.indexOf(submitNode) : after.length;
  const consentNodes = after.slice(0, cut).filter((n) => n.textContent.trim());
  const notes = after.slice(cut + 1).filter((n) => n.textContent.trim());
  if (consentNodes.length) {
    const consent = el('div', 'camp-form-consent');
    const label = el('label', 'camp-form-consent-label');
    const text = el('div', 'camp-form-consent-text');
    consentNodes.forEach((n, i) => {
      const w = el('div', i ? 'camp-form-consent-desc' : 'camp-form-consent-title');
      w.append(n);
      text.append(w);
    });
    label.append(el('input', 'camp-check', { type: 'checkbox', name: 'agreeConsent' }), text);
    consent.append(label);
    form.append(consent);
  }
  const wrap = el('div', 'camp-form-submit-wrap');
  const submit = el('div', 'camp-submit', { role: 'button', tabindex: '0' });
  if (submitNode) submit.append(submitNode);
  const status = el('p', 'camp-form-status', { role: 'status', 'aria-live': 'polite' });
  wrap.append(submit);
  notes.forEach((n) => {
    const note = el('div', 'camp-form-note');
    note.append(n);
    wrap.append(note);
  });
  wrap.append(status);
  form.append(wrap);
  wireSubmit(form, submit, status);
  return { slot, form };
}

export default function decorate(block) {
  if (block.querySelector(':scope > .ho-container')) return;
  const heading = el('div', 'camp-hero-heading');
  const desc = el('div', 'camp-hero-desc');
  const sub = el('div', 'camp-hero-sub');
  const meta = el('div', 'camp-hero-meta');
  const right = el('div', 'camp-hero-right');
  const cardsRow = el('div', 'camp-hero-cards-row');

  [...block.children].forEach((row) => {
    const nodes = rowNodes(row);
    if (!nodes.length) return;
    if (nodes.some(isHeading)) {
      nodes.forEach((n) => {
        if (isHeading(n)) heading.append(n);
        else if (n.textContent.trim()) desc.append(n);
      });
    } else if (nodes.some((n) => n.matches('ul, ol'))) {
      const { slot, form } = buildForm(nodes);
      right.append(slot, form);
    } else if (nodes.some(media)) {
      nodes.forEach((n) => {
        const r = el('div', meta.children.length ? 'camp-hero-meta-row camp-hero-loc' : 'camp-hero-meta-row camp-hero-date');
        r.append(n);
        meta.append(r);
      });
    } else if (nodes.every(boldOnly)) {
      nodes.forEach((n) => {
        const card = el('div', 'camp-info-card');
        card.append(n);
        cardsRow.append(card);
      });
    } else {
      nodes.forEach((n) => sub.append(n));
    }
  });

  const intro = el('div');
  [heading, desc, sub].forEach((n) => {
    if (n.children.length) intro.append(n);
  });
  const left = el('div', 'camp-hero-left');
  left.append(intro);
  if (meta.children.length) left.append(meta);
  const grid = el('div', 'camp-hero-grid');
  grid.append(left, right);
  const card = el('div', 'camp-hero-card');
  card.append(grid);
  const aos = el('div', '', { 'data-aos': 'fade-up', 'data-aos-duration': '400' });
  aos.append(card);
  if (cardsRow.children.length) {
    const cards = el('div', 'camp-hero-cards');
    cards.append(cardsRow);
    aos.append(cards);
  }
  const container = el('div', 'ho-container ho-spacing ho-spacing-small');
  container.append(aos);
  block.replaceChildren(container);

  import('../../scripts/aos.js')
    .then((m) => m.default(block))
    .catch(() => {});
}
