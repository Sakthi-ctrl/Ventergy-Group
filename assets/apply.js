(() => {
  const root = document.getElementById('apply');
  if (!root) return;
  const KEY = 'vg-apply-v1';
  const started = Date.now();
  let Q, S = { path: '', step: 0, a: {} };
  try { Object.assign(S, JSON.parse(sessionStorage.getItem(KEY) || '{}')); } catch (e) {}
  const save = () => sessionStorage.setItem(KEY, JSON.stringify(S));
  const h = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  const expand = (opts) => opts.flatMap((o) => (o === '@areas' ? Q.areas : [o]));
  const steps = () => {
    const p = Q.paths[S.path];
    const contact = { title: Q.contact_step.title, questions: Q.contact_step.questions.map((q) =>
      q.label === '@company' ? { ...q, label: p.contact.company, required: p.contact.company_required } : q) };
    return [...p.steps, contact];
  };

  function field(q) {
    const v = S.a[q.id];
    const req = q.required ? '' : ' <span class="vg-opt">optional</span>';
    const hint = q.hint ? `<p class="vg-hint" id="${q.id}-hint">${h(q.hint)}</p>` : '';
    if (q.type === 'one' || q.type === 'many') {
      const multi = q.type === 'many';
      const chips = expand(q.options).map((o) => {
        const on = multi ? (v || []).includes(o) : v === o;
        return `<label class="vg-chip${on ? ' on' : ''}"><input type="${multi ? 'checkbox' : 'radio'}" name="${q.id}" value="${h(o)}"${on ? ' checked' : ''}><span>${h(o)}</span></label>`;
      }).join('');
      return `<fieldset class="vg-q" data-id="${q.id}"><legend>${h(q.label)}${multi ? ' <span class="vg-opt">pick any</span>' : ''}${q.required ? '' : req}</legend>${hint}<div class="vg-chips">${chips}</div><p class="vg-err" id="${q.id}-err" aria-live="polite"></p></fieldset>`;
    }
    const tag = q.type === 'text'
      ? `<textarea id="${q.id}" name="${q.id}" rows="5" maxlength="${q.max || 1500}"${q.hint ? ` aria-describedby="${q.id}-hint"` : ''}>${h(v || '')}</textarea>`
      : `<input id="${q.id}" name="${q.id}" type="${q.type === 'email' ? 'email' : 'text'}" maxlength="${q.max || 200}" value="${h(v || '')}"${q.type === 'email' ? ' autocomplete="email"' : q.id === 'name' ? ' autocomplete="name"' : q.id === 'phone' ? ' autocomplete="tel" inputmode="tel"' : ''}>`;
    return `<div class="vg-q" data-id="${q.id}"><label for="${q.id}">${h(q.label)}${req}</label>${hint}${tag}<p class="vg-err" id="${q.id}-err" aria-live="polite"></p></div>`;
  }

  function progress(i, n) {
    return `<div class="vg-progress" role="progressbar" aria-label="Application progress" aria-valuemin="0" aria-valuemax="${n}" aria-valuenow="${i}"><span style="width:${(i / n) * 100}%"></span></div>`;
  }

  function render(focus = true) {
    let html;
    if (!S.path) {
      html = `<div class="vg-head"><p class="vg-kicker">Apply</p><h1>Build what comes next with us.</h1><p class="vg-lede">Tell us who you are and we will take you to the right application. About three minutes.</p></div>
        <div class="vg-paths">${Object.entries(Q.paths).map(([k, p], i) => `
          <button type="button" class="vg-path" data-path="${k}"><span class="vg-num">0${i + 1}</span><span class="vg-kicker">${h(p.kicker)}</span><strong>${h(p.label)}</strong><span class="vg-who">${h(p.who)}</span><span class="vg-go" aria-hidden="true">→</span></button>`).join('')}</div>`;
    } else if (S.step === 'done') {
      const d = Q.paths[S.path].done;
      html = `<div class="vg-head vg-done"><p class="vg-kicker">${h(Q.paths[S.path].kicker)}</p><h1>${h(d.title)}</h1>${S.preview ? '<p class="vg-note">Preview: nothing was sent. The live site sends this to the studio.</p>' : ''}
        <ol class="vg-next">${d.next.map((t) => `<li>${h(t)}</li>`).join('')}</ol><a class="vg-btn" href="/">Back to Ventergy</a></div>`;
    } else {
      const all = steps(), p = Q.paths[S.path], review = S.step === all.length;
      const n = all.length + 1;
      const body = review ? reviewHtml(all) : all[S.step].questions.map(field).join('');
      html = `${progress(S.step + 1, n)}<div class="vg-head"><p class="vg-kicker">${h(p.kicker)} · Step ${S.step + 1} of ${n}</p><h1>${review ? 'Check and send' : h(all[S.step].title)}</h1></div>
        <form class="vg-form" novalidate>${body}
          <div class="vg-trap" aria-hidden="true"><label>Leave empty<input name="vg_confirm_field" tabindex="-1" autocomplete="off"></label></div>
          ${review && p.fine_print ? `<p class="vg-fine">${h(p.fine_print)}</p>` : ''}
          ${review ? '<label class="vg-consent"><input type="checkbox" name="consent" required> <span>Ventergy may contact me about this application. <a href="/privacy">Privacy</a></span></label><p class="vg-err vg-send-err" aria-live="assertive"></p>' : ''}
          <div class="vg-nav"><button type="button" class="vg-back">← Back</button><button type="submit" class="vg-btn">${review ? 'Send application' : 'Continue'}</button></div>
        </form>`;
    }
    root.innerHTML = html;
    if (focus) { const t = root.querySelector('h1'); t.tabIndex = -1; t.focus({ preventScroll: true }); root.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); }
  }

  function reviewHtml(all) {
    return `<dl class="vg-review">${all.map((st, i) => st.questions.filter((q) => S.a[q.id] && String(S.a[q.id]).length).map((q) =>
      `<div><dt>${h(q.label === '@company' ? Q.paths[S.path].contact.company : q.label)}</dt><dd>${h([].concat(S.a[q.id]).join(', '))}</dd><button type="button" class="vg-edit" data-step="${i}">Edit</button></div>`).join('')).join('')}</dl>`;
  }

  function read(form) {
    steps()[S.step].questions.forEach((q) => {
      if (q.type === 'many') S.a[q.id] = [...form.querySelectorAll(`[name="${q.id}"]:checked`)].map((x) => x.value);
      else if (q.type === 'one') S.a[q.id] = (form.querySelector(`[name="${q.id}"]:checked`) || {}).value || '';
      else S.a[q.id] = form.elements[q.id].value.trim();
    });
    save();
  }

  function check(form) {
    let first = null;
    steps()[S.step].questions.forEach((q) => {
      const v = S.a[q.id], box = form.querySelector(`[data-id="${q.id}"]`);
      let msg = '';
      if (q.required && (!v || !v.length)) msg = q.type === 'one' ? 'Pick one.' : q.type === 'many' ? 'Pick at least one.' : 'This one is needed.';
      else if (q.type === 'email' && v && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) msg = 'That email does not look right.';
      box.querySelector('.vg-err').textContent = msg;
      box.classList.toggle('bad', !!msg);
      box.querySelectorAll('input,textarea').forEach((x) => { if (msg) { x.setAttribute('aria-invalid', 'true'); x.setAttribute('aria-errormessage', q.id + '-err'); } else { x.removeAttribute('aria-invalid'); x.removeAttribute('aria-errormessage'); } });
      if (msg && !first) first = box;
    });
    if (first) { (first.querySelector('input,textarea') || first).focus(); return false; }
    return true;
  }

  async function send(form) {
    const err = form.querySelector('.vg-send-err');
    if (!form.elements.consent.checked) { err.textContent = 'Please tick the box so we can reply.'; return; }
    const endpoint = root.dataset.endpoint;
    const btn = form.querySelector('[type=submit]');
    if (!endpoint && root.dataset.live) { err.textContent = 'The online form is not connected yet, so nothing was sent. Your answers are still here. Please try again soon.'; return; }   /* a live host with no form service yet */
    if (!endpoint) { S.preview = true; S.step = 'done'; save(); render(); return; }
    btn.disabled = true; btn.textContent = 'Sending…';
    const fd = new FormData();
    fd.append('path', S.path);
    Object.entries(S.a).forEach(([k, v]) => [].concat(v).forEach((x) => fd.append(Array.isArray(v) ? k + '[]' : k, x)));
    fd.append('vg_confirm_field', form.elements.vg_confirm_field.value);
    fd.append('secs', String(Math.round((Date.now() - started) / 1000)));
    fd.append('page', location.pathname);
    fd.append('source', document.referrer.slice(0, 200));
    try {
      const r = await fetch(endpoint, { method: 'POST', body: fd, headers: { 'X-Requested-With': 'fetch' } });
      let j = null;
      try { j = await r.json(); } catch (x) {}
      if (!j || !j.ok) throw new Error((j && j.message) || '');
      S.step = 'done'; S.preview = false; S.a = {}; save(); render();
    } catch (e) {
      err.textContent = (e && e.message && !/fetch|network|json|unexpected/i.test(e.message) ? e.message : '') || 'It did not send. Your answers are still here. Please try again.';
      btn.disabled = false; btn.textContent = 'Send application';
    }
  }

  root.addEventListener('click', (e) => {
    const path = e.target.closest('.vg-path');
    if (path) { S.path = path.dataset.path; S.step = 0; save(); return render(); }
    if (e.target.closest('.vg-back')) {
      const form = root.querySelector('form');
      if (S.step < steps().length) read(form);
      if (S.step === 0) S.path = ''; else S.step -= 1;
      save(); return render();
    }
    const edit = e.target.closest('.vg-edit');
    if (edit) { S.step = +edit.dataset.step; save(); return render(); }
  });
  const clear = (e) => {   // an answered question drops its error at once
    const box = e.target.closest('.vg-q');
    if (!box || !box.classList.contains('bad')) return;
    box.classList.remove('bad'); box.querySelector('.vg-err').textContent = '';
    box.querySelectorAll('[aria-invalid]').forEach((x) => { x.removeAttribute('aria-invalid'); x.removeAttribute('aria-errormessage'); });
  };
  root.addEventListener('input', clear);
  root.addEventListener('change', (e) => {
    clear(e);
    const chip = e.target.closest('.vg-chip');
    if (!chip) return;
    if (e.target.type === 'radio') chip.parentNode.querySelectorAll('.vg-chip').forEach((c) => c.classList.remove('on'));
    chip.classList.toggle('on', e.target.checked);
  });
  root.addEventListener('submit', (e) => {
    e.preventDefault();
    const form = e.target;
    if (S.step === steps().length) return send(form);
    read(form);
    if (!check(form)) return;
    S.step += 1; save(); render();
  });

  fetch(root.dataset.questions).then((r) => r.json()).then((j) => {
    Q = j;
    const want = new URLSearchParams(location.search).get('path');
    if (S.step === 'done') { S.path = ''; S.step = 0; S.a = {}; S.preview = false; }   // a finished application never shows again on a new visit
    if (want && Q.paths[want] && S.path !== want) { S.path = want; S.step = 0; }
    if (!Q.paths[S.path]) S.path = '';
    save(); render(false);
  }).catch(() => { root.innerHTML = '<p class="vg-note">The application did not load. Please refresh the page.</p>'; });
})();
