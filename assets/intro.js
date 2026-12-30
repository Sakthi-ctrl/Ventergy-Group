(() => {
  const H = document.documentElement, logo = document.getElementById('vg-logo'), mode = H.dataset.intro;
  if (!mode || !logo) { H.classList.remove('vg-intro'); return; }
  const full = mode === 'full';
  const LOCK = 1.6, GLIDE = full ? 5.0 : 0.45, END = full ? 5.6 : 0.9, PAGE = GLIDE + 0.1;
  const G = '#19E68C', V = [[8, 8], [60, 8], [100, 112], [140, 8], [192, 8], [118, 172], [82, 172]];
  const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2), cl = (v) => Math.max(0, Math.min(1, v)), lerp = (a, b, t) => a + (b - a) * t;
  try { localStorage.setItem('vg-intro-seen', '1'); } catch (e) {}
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  scrollTo(0, 0);

  const c = document.createElement('canvas');
  c.className = 'vg-intro-canvas'; c.setAttribute('aria-hidden', 'true');
  document.body.appendChild(c);
  const x = c.getContext('2d'), dp = Math.min(devicePixelRatio || 1, 2), w = innerWidth, h = innerHeight;
  c.width = w * dp; c.height = h * dp;

  // Geometry: the V large in the upper middle; its point sits on the floor where the cracks start.
  const s0 = Math.min(h * 0.0028, w * 0.0034), cx = w / 2 - 100 * s0, cy = h * 0.4 - 90 * s0, bx = cx + 100 * s0, by = cy + 172 * s0;
  const vPath = (s, ox, oy) => { x.beginPath(); V.forEach(([px, py], i) => x[i ? 'lineTo' : 'moveTo'](ox + px * s, oy + py * s)); x.closePath(); };
  const P = (() => { const p = V.map(([a, b]) => [cx + a * s0, cy + b * s0]); p.push(p[0]); const S = []; let L = 0;
    for (let i = 0; i < p.length - 1; i++) { const l = Math.hypot(p[i + 1][0] - p[i][0], p[i + 1][1] - p[i][1]); S.push([p[i], p[i + 1], L, l]); L += l; } return { S, L }; })();
  const at = (d) => { d = ((d % P.L) + P.L) % P.L; for (const [a, b, s, l] of P.S) if (d <= s + l) { const t = (d - s) / l; return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; } return P.S[0][0]; };

  // Cracks: seeded so every visit draws the same ground; they run out from under the V across a floor in perspective.
  let r = 9; const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647;
  const C = []; const span = Math.max(w, h * 1.2);
  (function grow0() {
    function grow(x0, y0, a, len, d, wd) { let x1 = x0, y1 = y0;
      for (let n = 0; n < len; n++) { a += (rnd() - 0.5) * 0.8; const st = span * (0.008 + rnd() * 0.012), nx = x1 + Math.cos(a) * st, ny = y1 + Math.sin(a) * st * 0.38;
        if (ny < by - h * 0.02) break; C.push([x1, y1, nx, ny, d, wd]); d += st; x1 = nx; y1 = ny;
        if (rnd() < 0.14 && len - n > 4) grow(x1, y1, a + (rnd() < 0.5 ? -1 : 1) * (0.4 + rnd() * 0.7), Math.floor((len - n) * 0.6), d, wd * 0.6); } }
    for (let i = 0; i < 9; i++) grow(bx + (rnd() - 0.5) * span * 0.02, by, Math.PI * (-0.02 + (i / 8) * 1.04) + (rnd() - 0.5) * 0.2, 30 + Math.floor(rnd() * 16), 0, 1);
  })();
  const CMAX = Math.max(1, ...C.map((q) => q[4]));
  // Embers: sparks that rise out of the cracks once they are open.
  const E = Array.from({ length: full ? 46 : 0 }, () => { const q = C[Math.floor(rnd() * C.length)] || [bx, by, bx, by, 0]; return { x: q[2], y: q[3], d: q[4], v: 18 + rnd() * 40, k: rnd() * 6.28, z: 0.6 + rnd() * 1.4 }; });
  const streams = [0, 1, 2, 3, 4, 5].map((i) => { const a = -Math.PI / 2 + (i * Math.PI) / 3 + 0.3, R = Math.max(w, h) * 0.7;
    return { sx: w / 2 + Math.cos(a) * R, sy: h / 2 + Math.sin(a) * R, qx: w / 2 + Math.cos(a + 1.2) * w * 0.3, qy: h / 2 + Math.sin(a + 1.2) * h * 0.45, d0: (i * P.L) / 6, dl: i * 0.06 }; });

  function floor(k) {
    if (k <= 0) return;
    const fade = x.createLinearGradient(0, by, 0, h); fade.addColorStop(0, 'rgba(120,170,145,0)'); fade.addColorStop(0.25, `rgba(120,170,145,${0.1 * k})`); fade.addColorStop(1, `rgba(120,170,145,${0.04 * k})`);
    x.strokeStyle = fade; x.lineWidth = 1; x.beginPath();
    for (let i = -14; i <= 14; i++) { x.moveTo(w / 2 + i * span * 0.02, by); x.lineTo(w / 2 + i * span * 0.16, h); }
    for (let j = 1; j < 9; j++) { const y = by + (h - by) * Math.pow(j / 9, 1.8); x.moveTo(0, y); x.lineTo(w, y); }
    x.stroke();
  }
  function cracks(reveal, t, alpha) {
    x.lineCap = 'round'; x.globalCompositeOperation = 'lighter';
    for (const [a, b, c2, d, dist, wd] of C) {
      if (dist > reveal) continue;
      const wave = Math.pow(Math.max(0, Math.sin(2 * Math.PI * (t * 1.4 - dist / (CMAX * 0.35)))), 3), lit = (0.35 + 0.65 * wave) * alpha;
      const depth = 0.55 + 0.45 * cl((b - by) / (h - by) * 3); // farther cracks are thinner and dimmer
      x.strokeStyle = `rgba(25,230,140,${0.09 * lit})`; x.lineWidth = (10 + 18 * wave) * wd * depth; x.beginPath(); x.moveTo(a, b); x.lineTo(c2, d); x.stroke();
      x.strokeStyle = `rgba(25,230,140,${0.45 * lit})`; x.lineWidth = (2 + 4 * wave) * wd * depth; x.stroke();
      x.strokeStyle = `rgba(232,255,244,${0.9 * lit})`; x.lineWidth = 0.9 * wd * depth; x.stroke();
    }
    x.globalCompositeOperation = 'source-over';
  }
  function embers(t, alpha) {
    if (!E.length || t < LOCK + 0.3) return;
    x.globalCompositeOperation = 'lighter'; x.fillStyle = G;
    for (const e of E) { const age = (t - LOCK - 0.3 - (e.d / CMAX) * 0.8) % 2.2; if (age < 0) continue;
      const a = (1 - age / 2.2) * alpha * 0.8; x.globalAlpha = a; x.beginPath(); x.arc(e.x + Math.sin(e.k + age * 2) * 6, e.y - age * e.v, e.z, 0, 7); x.fill(); }
    x.globalAlpha = 1; x.globalCompositeOperation = 'source-over';
  }

  let done = false, raf = 0, rose = false;
  const t0 = performance.now(), skips = ['pointerdown', 'wheel', 'keydown', 'touchstart', 'resize'];
  function finish() {
    if (done) return; done = true; cancelAnimationFrame(raf); c.remove();
    skips.forEach((ev) => removeEventListener(ev, finish, true));
    H.classList.remove('vg-intro', 'vg-intro-rise');
  }
  skips.forEach((ev) => addEventListener(ev, finish, { capture: true, passive: true }));

  function frame(now) {
    if (done) return;
    const t = (now - t0) / 1000;
    if (t >= END) return finish();
    const lr = logo.getBoundingClientRect(), g = ease(cl((t - GLIDE) / (END - GLIDE)));
    const s = lerp(s0, lr.width / 200, g), ox = lerp(cx, lr.left, g), oy = lerp(cy, lr.top, g);
    const pulse = 0.5 + 0.5 * Math.sin((t - (full ? LOCK : 0)) * 2 * Math.PI * 1.4), fade = 1 - g;
    if (!rose && t >= PAGE) { rose = true; H.classList.add('vg-intro-rise'); }

    x.setTransform(dp, 0, 0, dp, 0, 0); x.clearRect(0, 0, w, h);
    x.fillStyle = `rgba(5,6,8,${fade})`; x.fillRect(0, 0, w, h); // the page shows through as the backdrop fades
    const sh = full && t > LOCK && t < LOCK + 0.3 ? (1 - (t - LOCK) / 0.3) * 7 : 0;
    x.translate((Math.random() - 0.5) * sh, (Math.random() - 0.5) * sh);

    if (full && t < LOCK) streams.forEach((q) => {
      const k = cl((t - q.dl) / (LOCK - 0.35)), e = ease(k), a = at(q.d0);
      x.fillStyle = G; x.shadowColor = G; x.shadowBlur = 14;
      for (let j = 0; j < 9; j++) { const ee = Math.max(0, e - j * 0.022), u = 1 - ee; x.globalAlpha = 1 - j / 9; x.beginPath();
        x.arc(u * u * q.sx + 2 * u * ee * q.qx + ee * ee * a[0], u * u * q.sy + 2 * u * ee * q.qy + ee * ee * a[1], 2.6 - j * 0.2, 0, 7); x.fill(); }
      x.globalAlpha = 1; x.shadowBlur = 0;
      if (k > 0.72) { x.strokeStyle = G; x.lineWidth = 2; x.shadowBlur = 12; x.beginPath();
        for (let d = 0; d <= (P.L / 6) * cl((k - 0.72) / 0.28); d += 3) { const p = at(q.d0 + d); x[d ? 'lineTo' : 'moveTo'](p[0], p[1]); } x.stroke(); x.shadowBlur = 0; }
    });

    if (!full || t >= LOCK) {
      if (full) {
        floor(cl((t - LOCK) / 0.4) * fade);
        const glow = x.createRadialGradient(bx, by, 0, bx, by, Math.max(w, h) * 0.5);
        glow.addColorStop(0, `rgba(25,230,140,${(0.12 + 0.1 * pulse) * fade})`); glow.addColorStop(1, 'rgba(25,230,140,0)');
        x.fillStyle = glow; x.fillRect(0, 0, w, h);
        cracks(CMAX * ease(cl((t - LOCK) / 1.2)), t, fade);
        embers(t, fade);
        if (t < LOCK + 0.16) { x.fillStyle = `rgba(205,255,232,${0.4 * (1 - (t - LOCK) / 0.16)})`; x.fillRect(-10, -10, w + 20, h + 20); }
      }
      const appear = full ? 1 : ease(cl(t / 0.2));
      vPath(s, ox, oy); x.globalAlpha = appear; x.fillStyle = G; x.shadowColor = G;
      x.shadowBlur = lerp((24 + 34 * pulse) * (full ? 1 : 0.7), 4 + 8 * (0.5 + 0.5 * Math.sin((t * 2 * Math.PI) / 2.4)), g); x.fill(); x.shadowBlur = 0;
      // a cool edge light on the upper strokes, gone by the time the V is the logo
      x.globalAlpha = appear * 0.5 * fade; x.strokeStyle = 'rgba(225,255,240,1)'; x.lineWidth = 1; x.stroke(); x.globalAlpha = 1;
    }
    // vignette for depth
    x.setTransform(dp, 0, 0, dp, 0, 0);
    const vg = x.createRadialGradient(w / 2, h * 0.45, Math.min(w, h) * 0.3, w / 2, h * 0.45, Math.max(w, h) * 0.75);
    vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, `rgba(0,0,0,${0.55 * fade})`); x.fillStyle = vg; x.fillRect(0, 0, w, h);
    raf = requestAnimationFrame(frame);
  }
  raf = requestAnimationFrame(frame);
})();
