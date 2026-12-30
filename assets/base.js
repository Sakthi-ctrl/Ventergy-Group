(function () {
  'use strict';
  var root = document.documentElement;
  var clamp = function (v, a, b) { return v < (a === undefined ? 0 : a) ? (a || 0) : v > (b === undefined ? 1 : b) ? (b === undefined ? 1 : b) : v; };
  var smooth = function (a, b, v) { var t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
  var lerp = function (a, b, t) { return a + (b - a) * t; };

  var mq = window.matchMedia ? matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
  var q = new URLSearchParams(location.search);
  var reduced = mq.matches || q.get('motion') === 'reduce';
  if (reduced) root.classList.add('reduced');
  if (q.get('still') === '1') root.classList.add('still');   /* to check the still fallback by hand */

  /* The four live controls, each 0 to 1. The field's volume and density start low so it stays quiet; ground starts at 0 (darkest). */
  var P = { color: 0.5, volume: 0.3, ground: 0, density: 0.12 };   /* the field runs quiet behind the type */
  Object.keys(P).forEach(function (k) { if (q.has(k)) P[k] = clamp(parseFloat(q.get(k)) || 0); });
  var paramFns = [];
  function applyParams() {
    Object.keys(P).forEach(function (k) { root.style.setProperty('--k-' + k, P[k].toFixed(3)); });
    paramFns.forEach(function (f) { f(P); });
    dirty = true;
  }

  /* Sections that drive the scene: <section data-track="name">. */
  var tracks = {}, order = [];
  [].forEach.call(document.querySelectorAll('[data-track]'), function (el) {
    var n = el.getAttribute('data-track');
    tracks[n] = { el: el, top: 0, h: 0, enter: 0, p: 0, leave: 0, tEnter: 0, tP: 0, tLeave: 0 };
    order.push(n);
  });
  var vw = 0, vh = 0, docH = 0, scene = null, dirty = true, running = true, time = 0, last = 0;

  function measure() {
    vw = root.clientWidth; vh = window.innerHeight;
    var sy = window.pageYOffset;
    order.forEach(function (n) {
      var t = tracks[n], r = t.el.getBoundingClientRect();
      t.top = r.top + sy; t.h = r.height;
    });
    docH = Math.max(1, root.scrollHeight - vh);
    dirty = true;
  }
  function targets() {
    var sy = window.pageYOffset;
    order.forEach(function (n) {
      var t = tracks[n];
      t.tEnter = clamp((sy - (t.top - vh)) / vh);                 /* 0 as its top reaches the screen's bottom, 1 at the top */
      t.tP = t.h > vh + 2 ? clamp((sy - t.top) / (t.h - vh)) : clamp((sy - t.top) / Math.max(1, t.h)); /* progress while it holds */
      t.tLeave = clamp((sy - (t.top + t.h - vh)) / vh);           /* 0 until its bottom meets the screen's bottom */
    });
  }

  var heroOut = 0, areasOut = 0, areasLeave = 0, sigOut = 0;
  function frame(now) {
    requestAnimationFrame(frame);
    if (!running || !scene) { last = now; return; }
    var dt = Math.min(0.05, (now - last) / 1000 || 0.016); last = now;
    if (tourOn) tourStep(dt);
    targets();
    /* The hero's words fade as it leaves, so nothing slides under the header. */
    var ho = tracks.hero ? Math.round(clamp(tracks.hero.tP * 2.8) * 50) / 50 : 0;
    if (ho !== heroOut) { heroOut = ho; root.style.setProperty('--hero-out', ho); }
    /* The six areas: their words are gone by the time the section lets go, for the same reason. */
    var ta = tracks.areas, ao = ta ? Math.round(clamp((ta.tP - 0.935) / 0.055) * 50) / 50 : 0, al = ta ? Math.round(clamp(ta.tLeave * 9) * 50) / 50 : 0;
    if (ao !== areasOut) { areasOut = ao; root.style.setProperty('--areas-out', ao); }
    if (al !== areasLeave) { areasLeave = al; root.style.setProperty('--areas-leave', al); }
    /* Signal OS: its words are gone before they reach the header. */
    var ts = tracks.signal, so = ts ? Math.round(clamp((ts.tLeave - 0.22) / 0.3) * 50) / 50 : 0;
    if (so !== sigOut) { sigOut = so; root.style.setProperty('--sig-out', so); }
    var moving = false;
    if (reduced) {
      order.forEach(function (n) {
        var t = tracks[n];
        if (t.enter !== t.tEnter || t.p !== t.tP || t.leave !== t.tLeave) moving = true;
        t.enter = t.tEnter; t.p = t.tP; t.leave = t.tLeave;
      });
      if (!moving && !dirty) return;
    } else {
      time += dt;
      var k = 1 - Math.exp(-dt * 6.5);
      order.forEach(function (n) {
        var t = tracks[n];
        t.enter += (t.tEnter - t.enter) * k; t.p += (t.tP - t.p) * k; t.leave += (t.tLeave - t.leave) * k;
      });
    }
    dirty = false;
    scene.render({ t: reduced ? 8 : time, dt: dt, vw: vw, vh: vh, tracks: tracks, P: P, reduced: reduced });
  }

  /* The tour: a slow, even pass down the page, then back to the top. For the review screen only. */
  var tourOn = false, tourT = 0, TOUR = 44;
  function tourStep(dt) {
    tourT += dt;
    var u = (tourT % TOUR) / TOUR;
    var x = clamp((u - 0.07) / 0.80);
    var f = 0.35 * x + 0.65 * (x * x * (3 - 2 * x));
    window.scrollTo(0, f * docH);
    var fade = u < 0.02 ? u / 0.02 : u > 0.975 ? (1 - u) / 0.025 : 1;
    document.body.style.opacity = fade.toFixed(3);
  }
  function setTour(on) {
    tourOn = !!on && !reduced; tourT = 0;
    root.classList.toggle('touring', tourOn);
    if (!tourOn) document.body.style.opacity = '';
  }

  window.addEventListener('resize', measure);
  window.addEventListener('load', function () { measure(); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure);
  document.addEventListener('visibilitychange', function () { running = !document.hidden && !held; });
  if (mq.addEventListener) mq.addEventListener('change', function (e) {
    reduced = e.matches; root.classList.toggle('reduced', reduced); if (reduced) setTour(false); dirty = true;
  });

  /* A review page may hold this piece in a frame and steer it. */
  var held = false;
  window.addEventListener('message', function (e) {
    var d = e.data; if (!d || d.vg !== 1) return;
    if (d.params) { Object.keys(P).forEach(function (k) { if (typeof d.params[k] === 'number') P[k] = clamp(d.params[k]); }); applyParams(); }
    if ('tour' in d) setTour(d.tour);
    if ('run' in d) { held = !d.run; running = !document.hidden && !held; }
    if (typeof d.scrub === 'number') { setTour(false); window.scrollTo(0, clamp(d.scrub) * docH); }
    if (d.top) { window.scrollTo(0, 0); }
  });

  window.VG = {
    clamp: clamp, smooth: smooth, lerp: lerp, P: P, tracks: tracks,
    get reduced() { return reduced; },
    onParams: function (f) { paramFns.push(f); },
    set: function (o) { Object.keys(o).forEach(function (k) { if (k in P) P[k] = clamp(o[k]); }); applyParams(); },
    touch: function () { dirty = true; },
    tour: setTour,
    scene: function (s) {
      scene = s; measure(); applyParams();
      if (q.get('tour') === '1') setTour(true);
      requestAnimationFrame(frame);
      try { if (window.parent !== window) window.parent.postMessage({ vg: 1, ready: true, dir: root.getAttribute('data-dir') }, '*'); } catch (err) {}
      /* In a review frame: say where the page is, so the review screen's slider can follow. */
      if (window.parent !== window) setInterval(function () { if (!running) return; try { window.parent.postMessage({ vg: 1, dir: root.getAttribute('data-dir'), at: docH ? clamp(window.scrollY / docH) : 0, touring: tourOn }, '*'); } catch (err) {} }, 300);
    },
    /* A scene that cannot draw (no WebGL, a lost context) calls this: the page shows its stills. */
    still: function () { root.classList.add('still'); }
  };

  /* The opening moves the page up as it hands off, so the sections are measured again once it has. */
  if (window.MutationObserver) new MutationObserver(function () { measure(); setTimeout(measure, 900); }).observe(root, { attributes: true, attributeFilter: ['class', 'data-intro'] });
})();
