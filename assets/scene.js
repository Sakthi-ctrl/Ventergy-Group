(function () {
  'use strict';
  var VG = window.VG, clamp = VG.clamp, smooth = VG.smooth, lerp = VG.lerp;
  var cv = document.getElementById('field'), gl = null;
  try { gl = cv.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'high-performance' }); } catch (e) {}
  if (!gl) { VG.still(); return; }
  cv.addEventListener('webglcontextlost', function (e) { e.preventDefault(); VG.still(); });

  var root = document.documentElement;
  var small = Math.min(window.innerWidth, window.innerHeight) < 620 || window.innerWidth < 760;
  var SP = 5, EYE = 2.4, SHEETS = 8, NX = small ? 96 : 150, NZ = small ? 78 : 120;

  function rng(seed) { return function () { seed |= 0; seed = seed + 0x6D2B79F5 | 0; var t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  var R = rng(4190);

  /* ---------- the six forms, as points sampled along lines ---------- */
  function Lines() { this.s = []; this.len = 0; }
  Lines.prototype.add = function (a, b, u) {
    var l = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]); if (l < 1e-5) return this;
    this.s.push([a, b, l, u === undefined ? 0 : u]); this.len += l; return this;
  };
  Lines.prototype.poly = function (pts, closed, u) {
    for (var i = 0; i < pts.length - 1; i++) this.add(pts[i], pts[i + 1], u);
    if (closed) this.add(pts[pts.length - 1], pts[0], u); return this;
  };
  Lines.prototype.circle = function (c, r, n, plane, u) {
    var pts = [];
    for (var i = 0; i < n; i++) { var a = i / n * 6.2832, x = Math.cos(a) * r, y = Math.sin(a) * r;
      pts.push(plane === 'xz' ? [c[0] + x, c[1], c[2] + y] : plane === 'yz' ? [c[0], c[1] + x, c[2] + y] : [c[0] + x, c[1] + y, c[2]]); }
    return this.poly(pts, true, u);
  };
  Lines.prototype.box = function (c, w, h, d, u) {
    var x = w / 2, y = h / 2, z = d / 2, P = function (a, b, e) { return [c[0] + a * x, c[1] + b * y, c[2] + e * z]; };
    var e = [[-1,-1,-1, 1,-1,-1],[-1,1,-1, 1,1,-1],[-1,-1,1, 1,-1,1],[-1,1,1, 1,1,1],[-1,-1,-1, -1,1,-1],[1,-1,-1, 1,1,-1],[-1,-1,1, -1,1,1],[1,-1,1, 1,1,1],[-1,-1,-1, -1,-1,1],[1,-1,-1, 1,-1,1],[-1,1,-1, -1,1,1],[1,1,-1, 1,1,1]];
    for (var i = 0; i < 12; i++) this.add(P(e[i][0], e[i][1], e[i][2]), P(e[i][3], e[i][4], e[i][5]), u);
    return this;
  };
  /* n points spread evenly along every line, a touch of scatter so the lines are drawn in points, not wire. u: 'p' keeps the place along the line. */
  Lines.prototype.sample = function (n, jit, yaw) {
    var out = new Float32Array(n * 4), si = 0, acc = 0, s = this.s, cy = Math.cos(yaw || 0), sy = Math.sin(yaw || 0);
    for (var i = 0; i < n; i++) {
      var at = (i + R()) / n * this.len;
      while (si < s.length - 1 && acc + s[si][2] < at) { acc += s[si][2]; si++; }
      var g = s[si], t = clamp((at - acc) / g[2]);
      var x = g[0][0] + (g[1][0] - g[0][0]) * t + (R() - 0.5) * jit, y = g[0][1] + (g[1][1] - g[0][1]) * t + (R() - 0.5) * jit, z = g[0][2] + (g[1][2] - g[0][2]) * t + (R() - 0.5) * jit;
      out[i * 4] = x * cy + z * sy; out[i * 4 + 1] = y; out[i * 4 + 2] = -x * sy + z * cy; out[i * 4 + 3] = g[3] === 'p' ? t : g[3];
    }
    return out;
  };

  function formEnergy(n) {           /* three lattice towers carrying six lines */
    var L = new Lines(), ends = [], xs = [-2.15, 0, 2.15], y0 = -1.45, hgt = 2.75;
    xs.forEach(function (ox, ti) {
      var ts = [0, 0.17, 0.32, 0.45, 0.57, 0.69, 0.81, 0.93, 1], prev = null, mine = [];
      for (var i = 0; i < ts.length; i++) {
        var t = ts[i], w = t < 0.57 ? lerp(0.34, 0.09, t / 0.57) : lerp(0.09, 0.06, (t - 0.57) / 0.43), y = y0 + t * hgt;
        var c = [[ox - w, y, -w], [ox + w, y, -w], [ox + w, y, w], [ox - w, y, w]];
        L.poly(c, true);
        if (prev) for (var k = 0; k < 4; k++) { L.add(prev[k], c[k]); L.add(prev[k], c[(k + 1) % 4]); L.add(prev[(k + 1) % 4], c[k]); }
        prev = c;
      }
      [[0.69, 0.66], [0.81, 0.54], [0.93, 0.42]].forEach(function (a) {
        var y = y0 + a[0] * hgt, yu = y + 0.13 * hgt;
        [-1, 1].forEach(function (sd) {
          var e = [ox, y, sd * a[1]];
          L.add([ox, y, sd * 0.08], e); L.add([ox, yu - 0.06, sd * 0.07], e); L.add(e, [ox, y - 0.13, sd * a[1]]);
          mine.push([ox, y - 0.13, sd * a[1]]);
        });
      });
      ends.push(mine);
    });
    function span(a, b) { var pts = []; for (var i = 0; i <= 14; i++) { var t = i / 14; pts.push([lerp(a[0], b[0], t), lerp(a[1], b[1], t) - 0.26 * 4 * t * (1 - t), lerp(a[2], b[2], t)]); } L.poly(pts, false, 1); }
    for (var e = 0; e < 6; e++) {
      span(ends[0][e], ends[1][e]); span(ends[1][e], ends[2][e]);
      var a = ends[0][e], b = ends[2][e], o1 = [], o2 = [];
      for (var i = 0; i <= 7; i++) { var t = i / 14; o1.push([a[0] - 2.15 * 2 * t, a[1] - 0.26 * 4 * t * (1 - t), a[2]]); o2.push([b[0] + 2.15 * 2 * t, b[1] - 0.26 * 4 * t * (1 - t), b[2]]); }
      L.poly(o1, false, 1); L.poly(o2, false, 1);
    }
    return L.sample(n, 0.018, 0.62);
  }

  function formService(n) {          /* a served street: three houses, the route between their doors, one pin */
    var L = new Lines(), y0 = -1.25;
    function house(ox, oz, w, h, d, rh) {
      var f = oz + d / 2, b = oz - d / 2, l = ox - w / 2, r = ox + w / 2, t = y0 + h;
      L.box([ox, y0 + h / 2, oz], w, h, d);
      var rf = [ox, t + rh, f], rb = [ox, t + rh, b];
      L.add(rf, rb); L.add([l, t, f], rf); L.add([r, t, f], rf); L.add([l, t, b], rb); L.add([r, t, b], rb);
      L.poly([[ox - 0.11, y0, f], [ox - 0.11, y0 + 0.42, f], [ox + 0.11, y0 + 0.42, f], [ox + 0.11, y0, f]], false);
      L.poly([[l + 0.14, y0 + h * 0.5, f], [l + 0.36, y0 + h * 0.5, f], [l + 0.36, y0 + h * 0.5 + 0.2, f], [l + 0.14, y0 + h * 0.5 + 0.2, f]], true);
      L.poly([[r - 0.36, y0 + h * 0.5, f], [r - 0.14, y0 + h * 0.5, f], [r - 0.14, y0 + h * 0.5 + 0.2, f], [r - 0.36, y0 + h * 0.5 + 0.2, f]], true);
      return [ox, f];
    }
    var doors = [house(-1.85, -0.1, 1.15, 0.72, 0.95, 0.42), house(0, -0.25, 1.3, 1.05, 1.05, 0.5), house(1.85, -0.1, 1.15, 0.72, 0.95, 0.42)];
    var st = 1.25;
    L.add([-3.1, y0, st], [3.1, y0, st], 'p'); L.add([-3.1, y0, st + 0.34], [3.1, y0, st + 0.34]);
    doors.forEach(function (d) { L.add([d[0], y0, d[1]], [d[0], y0, st], 'p'); });
    var py = y0 + 1.05 + 0.5 + 0.95;
    L.circle([0, py, -0.25], 0.3, 28, 'xy'); L.circle([0, py, -0.25], 0.1, 14, 'xy');
    L.add([-0.26, py - 0.15, -0.25], [0, py - 0.66, -0.25]); L.add([0.26, py - 0.15, -0.25], [0, py - 0.66, -0.25]);
    return L.sample(n, 0.016, 0.5);
  }

  function formFire(n) {             /* a ladder truck, ladder raised over the cab */
    var L = new Lines(), y0 = -1.3, i;
    L.box([0.35, y0 + 0.78, 0], 3.0, 0.82, 1.0);                       /* body */
    L.box([-1.72, y0 + 0.86, 0], 1.0, 0.98, 1.0);                      /* cab */
    L.poly([[-2.22, y0 + 0.86, -0.36], [-2.22, y0 + 1.24, -0.36], [-2.22, y0 + 1.24, 0.36], [-2.22, y0 + 0.86, 0.36]], true);
    L.poly([[-2.05, y0 + 0.86, 0.5], [-2.05, y0 + 1.22, 0.5], [-1.42, y0 + 1.22, 0.5], [-1.42, y0 + 0.86, 0.5]], true);
    L.box([-1.72, y0 + 1.41, 0], 0.5, 0.1, 0.7);                       /* light bar */
    [-1.72, 0.55, 1.3].forEach(function (x) { [-0.5, 0.5].forEach(function (z) { L.circle([x, y0 + 0.3, z], 0.3, 20, 'xy'); L.circle([x, y0 + 0.3, z], 0.12, 10, 'xy'); }); });
    for (i = 0; i < 4; i++) L.add([-0.7 + i * 0.75, y0 + 0.45, 0.5], [-0.7 + i * 0.75, y0 + 1.12, 0.5]);   /* lockers */
    L.add([-1.1, y0 + 0.45, 0.5], [1.8, y0 + 0.45, 0.5]);
    L.circle([1.0, y0 + 1.2, 0], 0.36, 20, 'xz');                      /* turntable */
    var a = [1.0, y0 + 1.25], b = [-2.3, y0 + 2.75];
    [-0.17, 0.17].forEach(function (z) { L.add([a[0], a[1], z], [b[0], b[1], z], 1); L.add([a[0], a[1] + 0.16, z], [b[0] + 0.06, b[1] + 0.13, z], 1); });
    for (i = 0; i <= 16; i++) { var t = i / 16, x = lerp(a[0], b[0], t), y = lerp(a[1], b[1], t); L.add([x, y, -0.17], [x, y, 0.17], 1); }
    L.add([-3.1, y0, 0.86], [3.1, y0, 0.86]);
    return L.sample(n, 0.015, 0.52);
  }

  function formChip(n) {             /* a processor on its board: body, die, legs on four sides, traces running out */
    var L = new Lines(), i, sd;
    L.box([0, 0, 0], 2.2, 0.22, 2.2);
    L.poly([[-0.78, 0.11, -0.78], [0.78, 0.11, -0.78], [0.78, 0.11, 0.78], [-0.78, 0.11, 0.78]], true);
    L.poly([[-0.4, 0.11, -0.4], [0.4, 0.11, -0.4], [0.4, 0.11, 0.4], [-0.4, 0.11, 0.4]], true, 2);
    L.poly([[-0.4, 0.11, 0], [0.4, 0.11, 0]], false, 2); L.poly([[0, 0.11, -0.4], [0, 0.11, 0.4]], false, 2);
    L.circle([-0.92, 0.11, 0.92], 0.07, 10, 'xz');
    for (sd = 0; sd < 4; sd++) for (i = -4; i <= 4; i++) {
      var o = i * 0.22, k = o + (i === 0 ? 0 : (i > 0 ? 1 : -1) * 0.34 * Math.abs(i) / 4), far = 3.05 - Math.abs(i) * 0.1;
      var leg = [[1.1, 0, o], [1.38, 0, o], [1.38, -0.2, o], [1.6, -0.2, o]], tr = [[1.6, -0.2, o], [1.95, -0.2, o], [2.3, -0.2, k], [far, -0.2, k]];
      var turn = function (q) { return sd === 0 ? q : sd === 1 ? [-q[0], q[1], -q[2]] : sd === 2 ? [q[2], q[1], q[0]] : [-q[2], q[1], -q[0]]; };
      L.poly(leg.map(turn), false); L.poly(tr.map(turn), false, 'p');
    }
    return L.sample(n, 0.012, 0.62);
  }

  function formFactory(n) {          /* a production line: two belts carrying parts under one gantry, seen from above */
    var L = new Lines(), y0 = -0.5, zs = [-0.72, 0.72], i;
    zs.forEach(function (z) {
      L.add([-2.9, y0, z - 0.3], [2.9, y0, z - 0.3]); L.add([-2.9, y0, z + 0.3], [2.9, y0, z + 0.3]);
      for (i = 0; i <= 14; i++) { var x = -2.9 + i * (5.8 / 14); L.add([x, y0, z - 0.3], [x, y0, z + 0.3]); }
    });
    L.add([0, y0 - 0.2, -1.45], [0, y0 + 1.7, -1.45]); L.add([0, y0 - 0.2, 1.45], [0, y0 + 1.7, 1.45]);
    L.box([0, y0 + 1.78, 0], 0.2, 0.16, 3.0);
    zs.forEach(function (z) { L.add([0, y0 + 1.7, z], [0, y0 + 1.0, z]); L.box([0, y0 + 0.86, z], 0.34, 0.28, 0.34); });
    var parts = new Lines();
    zs.forEach(function (z, zi) { for (i = 0; i < 4; i++) parts.box([-2.9 + (i + zi * 0.5) * 1.45, y0 + 0.23, z], 0.42, 0.42, 0.42, 1); });
    var a = L.sample(Math.floor(n * 0.5), 0.014, 0), b = parts.sample(n - Math.floor(n * 0.5), 0.012, 0), out = new Float32Array(n * 4);
    out.set(a, 0); out.set(b, a.length); return out;
  }

  function formHorn(n) {             /* a megaphone, and what it sends out */
    var L = new Lines(), i, xs = [-1.0, -0.55, -0.1, 0.35, 0.8, 1.2, 1.55], rad = function (x) { return 0.28 + (x + 1.0) / 2.55 * 0.98; };
    xs.forEach(function (x) { L.circle([x, 0, 0], rad(x), x > 1 ? 40 : 26, 'yz'); });
    L.circle([1.6, 0, 0], rad(1.6) + 0.05, 44, 'yz');
    for (i = 0; i < 12; i++) { var a = i / 12 * 6.2832; L.add([-1.0, Math.cos(a) * 0.28, Math.sin(a) * 0.28], [1.55, Math.cos(a) * rad(1.55), Math.sin(a) * rad(1.55)]); }
    L.circle([-1.75, 0, 0], 0.28, 18, 'yz'); L.circle([-1.82, 0, 0], 0.36, 20, 'yz');
    for (i = 0; i < 6; i++) { var b = i / 6 * 6.2832; L.add([-1.75, Math.cos(b) * 0.28, Math.sin(b) * 0.28], [-1.0, Math.cos(b) * 0.28, Math.sin(b) * 0.28]); }
    L.poly([[-1.22, -0.28, -0.09], [-1.42, -1.12, -0.09], [-1.66, -1.12, -0.09], [-1.5, -0.28, -0.09]], false);
    L.poly([[-1.22, -0.28, 0.09], [-1.42, -1.12, 0.09], [-1.66, -1.12, 0.09], [-1.5, -0.28, 0.09]], false);
    L.add([-1.42, -1.12, -0.09], [-1.42, -1.12, 0.09]); L.add([-1.66, -1.12, -0.09], [-1.66, -1.12, 0.09]);
    [[2.05, 0.78, 2], [2.5, 1.02, 3], [2.95, 1.26, 4]].forEach(function (w) {      /* three broken rings leaving the mouth */
      for (var q = 0; q < 4; q++) { var pts = []; for (var j = 0; j <= 8; j++) { var c = q * 1.5708 + 0.32 + j / 8 * 0.93; pts.push([w[0], Math.cos(c) * w[1], Math.sin(c) * w[1]]); } L.poly(pts, false, w[2]); }
    });
    return L.sample(n, 0.014, 0.66);
  }

  /* ---------- the points ---------- */
  var per = NX * NZ, N = per * SHEETS;
  var aA = new Float32Array(N * 3), aB = new Float32Array(N * 3), aM = new Float32Array(N * 4);
  var makers = [null, formEnergy, formService, formFire, formChip, formFactory, formHorn, null];
  for (var k = 0; k < SHEETS; k++) {
    var idx = [], o, i;
    for (var iz = 0; iz < NZ; iz++) for (var ix = 0; ix < NX; ix++) {
      i = k * per + iz * NX + ix;
      aA[i * 3] = -13 + (ix + 0.5 + (R() - 0.5) * 0.16) / NX * 26; aA[i * 3 + 1] = k; aA[i * 3 + 2] = 4 - (iz + 0.5 + (R() - 0.5) * 0.16) / NZ * 34;
      aM[i * 4 + 1] = R(); aM[i * 4 + 2] = R();
      if (makers[k] && (ix + iz) % 2 === 0) idx.push(i);
    }
    if (makers[k]) {
      var pts = makers[k](idx.length);
      for (var j = idx.length - 1; j > 0; j--) { var q = Math.floor(R() * (j + 1)), tmp = idx[j]; idx[j] = idx[q]; idx[q] = tmp; }
      for (j = 0; j < idx.length; j++) { o = idx[j]; aB[o * 3] = pts[j * 4]; aB[o * 3 + 1] = pts[j * 4 + 1]; aB[o * 3 + 2] = pts[j * 4 + 2]; aM[o * 4] = k; aM[o * 4 + 3] = pts[j * 4 + 3]; }
    }
  }

  var VS = [
    'attribute vec3 aA; attribute vec3 aB; attribute vec4 aM;',
    'uniform float uT, uCore, uDens, uPx, uAspect, uPitch, uVol, uColor, uScale, uIn, uEye, uDpr, uLane;',
    'uniform vec3 uCam, uCorePos, uAccent; uniform vec2 uOff; uniform float uF[8]; uniform vec4 uBox[4]; uniform float uTop;',
    'varying vec4 vC;',
    'const float SP = 5.0;',
    'vec2 rot(vec2 v, float a){ float c = cos(a), s = sin(a); return vec2(v.x * c - v.y * s, v.x * s + v.y * c); }',
    'float inbox(vec2 n, vec4 b){ vec2 d = max(b.xy - n, n - b.zw); return 1.0 - smoothstep(0.0, 0.05, max(d.x, d.y)); }',
    'void main(){',
    '  float id = aM.x, seed = aM.y, rank = aM.z, u = aM.w, sheet = aA.y;',
    '  vec3 p = vec3(aA.x, -sheet * SP, aA.z);',
    '  float w = sin(p.x * 0.42 + uT * 0.22 + sheet * 1.7) * 0.5 + sin(p.z * 0.36 - uT * 0.17 + p.x * 0.15 + sheet) * 0.5 + sin((p.x + p.z) * 0.9 + uT * 0.3) * 0.12;',
    '  p.y += w * 0.5;',
    '  float edge = smoothstep(13.0, 8.5, abs(aA.x)) * smoothstep(-30.0, -21.0, aA.z);',
    '  vec3 ink = vec3(0.96, 0.95, 0.93);',
    '  vec3 col = mix(ink, uAccent, clamp(smoothstep(0.2, 1.0, w) * 0.7 + sheet / 7.0 * 0.5, 0.0, 1.0) * uColor);',
    '  float alpha = 0.9 * edge, big = 1.0, fm = 0.0;',
    '  if (sheet < 0.5) {',                                    /* the surface carries six streams, running toward the viewer */
    '    float lx = (aA.x + uLane) / (2.0 * uLane) * 6.0, lw = uLane / 3.0, dxl = (fract(lx) - 0.5) * lw;',
    '    float nar = step(uLane, 8.5);',
    '    float ln = step(abs(aA.x), uLane) * step(abs(dxl), lw * mix(0.37, 0.5, nar)) * step(seed, mix(0.6, 0.8, nar));',
    '    p.x -= dxl * 0.94 * ln;',
    '    float pulse = smoothstep(0.4, 0.0, fract(aA.z * 0.07 - uT * 0.1 + floor(lx) * 0.37));',
    '    col = mix(col, uAccent, ln * (0.7 + 0.3 * pulse) * uColor);',
    '    alpha = mix(alpha, (0.7 + 0.6 * pulse) * (1.0 + 0.5 * nar) * smoothstep(-30.0, -25.0, aA.z), ln); big = mix(big, 1.35 + 0.6 * pulse + 0.9 * nar, ln);',
    '  }',
    '  if (id > 0.5) {',
    '    float F = uF[int(id + 0.5)];',
    '    float fl = smoothstep(0.0, 1.0, clamp(F * 1.5 - seed * 0.5, 0.0, 1.0));',
    '    vec3 q = aB; vec3 fc = mix(ink, uAccent, 0.42 * uColor); float fa = 1.0;',
    '    if (id < 1.5) { if (u > 0.5) q.y += sin(q.x * 1.6 + uT * 0.9 + q.z * 2.0) * 0.035; }',
    '    else if (id < 2.5) { if (u > 0.001 && u < 0.999) { float pl = fract(u * 3.0 - uT * 0.16); fa = 0.45 + 0.9 * smoothstep(0.22, 0.0, pl); fc = mix(fc, uAccent, smoothstep(0.3, 0.0, pl) * uColor); } }',
    '    else if (id < 3.5) { if (u > 0.5) { fa = 1.2; fc = mix(ink, uAccent, 0.85 * uColor); } else fa = 0.9; }',
    '    else if (id < 4.5) {',
    '      if (u > 1.5) { fa = 1.3; fc = mix(ink, uAccent, 0.85 * uColor); }',
    '      else if (u > 0.001 && u < 0.999) { float pl2 = fract(u * 1.4 - uT * 0.22); fa = 0.42 + 0.85 * smoothstep(0.3, 0.0, pl2); fc = mix(fc, uAccent, smoothstep(0.32, 0.0, pl2) * uColor); }',
    '      else fa = 0.9;',
    '      q.yz = rot(q.yz, 0.66);',
    '    }',
    '    else if (id < 5.5) { if (u > 0.5) { q.x = mod(q.x + uT * 0.26 + 2.9, 5.8) - 2.9; fa = 1.25 * smoothstep(2.9, 2.5, abs(q.x)); fc = mix(ink, uAccent, 0.8 * uColor); } else fa = 0.8; q.xz = rot(q.xz, -0.62); q.yz = rot(q.yz, 0.36); }',
    '    else { if (u > 1.5) { float pw = fract(u * 0.3 - uT * 0.32); fa = 0.25 + 1.05 * smoothstep(0.55, 0.0, pw); fc = mix(ink, uAccent, 0.9 * uColor); } else fa = 0.9; q.xy = rot(q.xy, 0.3); }',
    '    q.xz = rot(q.xz, 0.16 * sin(uT * 0.17 + id));',
    '    vec3 home = vec3(uOff.x, uEye - id * SP + uOff.y, -4.5) + q * uScale;',
    '    p = mix(p, home, fl); p.y += sin(fl * 3.14159) * (seed - 0.35) * 0.9;',
    '    col = mix(col, fc, fl); alpha = mix(alpha, fa, fl); big = mix(big, 1.15, fl); fm = fl;',
    '  }',
    '  if (uCore > 0.0) {',                                    /* the six sheets close up into one ordered stack on one spine */
    '    float c = smoothstep(0.0, 1.0, clamp(uCore * 1.7 - seed * 0.7, 0.0, 1.0));',
    '    float keep = step(0.5, sheet) * step(sheet, 6.5);',
    '    vec2 g = vec2(aA.x / 13.0, (aA.z + 13.0) / 17.0);',
    '    vec3 tgt = vec3(g.x * 1.5, (3.5 - sheet) * 0.5, g.y * 1.5);',
    '    tgt.xz = rot(tgt.xz, uT * 0.06 + 0.62); tgt.yz = rot(tgt.yz, 0.4);',
    '    p = mix(p, uCorePos + tgt * uScale, c);',
    '    vec2 cell = abs(fract(g * 3.0 + 0.5) - 0.5);',
    '    float line = 1.0 - smoothstep(0.02, 0.05, min(cell.x, cell.y));',
    '    float spine = 1.0 - smoothstep(0.05, 0.1, length(g));',
    '    vec3 cc = mix(ink, uAccent, clamp(spine + 0.3 * (1.0 - line), 0.0, 1.0) * uColor);',
    '    col = mix(col, cc, c); alpha = mix(alpha, mix(0.13, 1.0, max(line, spine)) * keep, c); big = mix(big, 0.85 + 0.45 * max(line, spine), c); fm = max(fm, c * 0.4);',
    '  }',
    '  vec3 v = p - uCam; float ca = cos(uPitch), sa = sin(uPitch);',
    '  float depth = -v.y * sa - v.z * ca, up = v.y * ca - v.z * sa;',
    '  float f = 2.1445;',
    '  gl_Position = vec4(v.x * f / uAspect, up * f, depth - 0.2, depth);',
    '  vec2 ndc = gl_Position.xy / max(depth, 0.01);',
    '  float sz = uPx * (0.55 + seed * 0.9) * big / max(depth, 0.1);',
    '  float fog = exp(-depth * 0.036) * smoothstep(0.25, 1.6, depth);',
    '  float rv = length(vec2((aA.x + 13.0) / 26.0, (aA.z + 30.0) / 34.0));',                 /* on load the field lights outward from the logo corner, once */
    '  float a = alpha * fog * uVol * smoothstep(0.0, 0.3, uIn * 1.3 - rv * 0.7);',
    '  a *= 1.0 - 0.94 * max(max(inbox(ndc, uBox[0]), inbox(ndc, uBox[1])), max(inbox(ndc, uBox[2]), inbox(ndc, uBox[3])));',
    '  a *= mix(0.04, 1.0, smoothstep(uTop, uTop - 0.05, ndc.y));',                               /* and so does the header */                       /* small text keeps a clear ground */
    '  if (rank > uDens || depth < 0.2) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); a = 0.0; }',
    '  gl_PointSize = clamp(sz, 1.4 * uDpr, mix(2.5, 5.0, fm) * uDpr);',
    '  vC = vec4(col, a);',
    '}'
  ].join('\n');
  var FS = 'precision mediump float; varying vec4 vC; void main(){ vec2 c = gl_PointCoord - 0.5; float d = dot(c, c); float a = smoothstep(0.25, 0.1, d); gl_FragColor = vec4(vC.rgb, min(vC.a, 1.0) * a); }';

  function sh(type, src) { var s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) { console.error(gl.getShaderInfoLog(s)); return null; } return s; }
  var vs = sh(gl.VERTEX_SHADER, VS), fs = sh(gl.FRAGMENT_SHADER, FS);
  if (!vs || !fs) { VG.still(); return; }
  var pr = gl.createProgram(); gl.attachShader(pr, vs); gl.attachShader(pr, fs); gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) { console.error(gl.getProgramInfoLog(pr)); VG.still(); return; }
  gl.useProgram(pr);
  function attr(name, data, n) { var b = gl.createBuffer(), l = gl.getAttribLocation(pr, name); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, n, gl.FLOAT, false, 0, 0); }
  attr('aA', aA, 3); attr('aB', aB, 3); attr('aM', aM, 4);
  var U = {}; ['uT', 'uCore', 'uDens', 'uPx', 'uAspect', 'uPitch', 'uVol', 'uColor', 'uScale', 'uIn', 'uEye', 'uDpr', 'uLane', 'uCam', 'uCorePos', 'uAccent', 'uOff', 'uF', 'uBox', 'uTop'].forEach(function (n) { U[n] = gl.getUniformLocation(pr, n); });
  gl.disable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);   /* plain blending: crossings never burn out to white */

  var W = 0, H = 0, dpr = 1, bg = [5, 6, 8], green = [0.098, 0.902, 0.549];
  function size(vw, vh) {
    var d = Math.min(window.devicePixelRatio || 1, small ? 1.75 : 2), h = Math.max(vh, cv.clientHeight || vh);
    if (vw === W && h === H && d === dpr) return;
    W = vw; H = h; dpr = d; cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); gl.viewport(0, 0, cv.width, cv.height);
  }
  VG.onParams(function (P) {
    /* Color strength: a grey-green whisper, the brand green #19E68C as designed, then a hotter green. */
    var c = P.color, e = c < 0.5 ? [lerp(0.66, 0.098, c * 2), lerp(0.8, 0.902, c * 2), lerp(0.73, 0.549, c * 2)] : [lerp(0.098, 0, (c - 0.5) * 2), lerp(0.902, 1, (c - 0.5) * 2), lerp(0.549, 0.5, (c - 0.5) * 2)];
    green = e;
    root.style.setProperty('--accent', 'rgb(' + e.map(function (v) { return Math.round(v * 255); }).join(',') + ')');
    bg = [lerp(5, 30, P.ground), lerp(6, 36, P.ground), lerp(8, 40, P.ground)];
    root.style.setProperty('--bg', 'rgb(' + bg.map(Math.round).join(',') + ')');
  });

  var areas = [].slice.call(document.querySelectorAll('[data-area]')), ticks = [].slice.call(document.querySelectorAll('.gauge i'));
  var F = new Float32Array(8), t0 = null, shown = -2, boxes = new Float32Array(16);
  var lede = document.querySelector('.lede'), sigLine = document.querySelector('.sig .line'), nos = areas.map(function (el) { return el.querySelector('.no'); });
  var kicks = [document.querySelector('.hero .kicker'), document.querySelector('.areas .kicker'), document.querySelector('.sig .kicker'), document.querySelector('.close .kicker')], pathsEl = document.querySelector('.paths'), Z = { enter: 0, p: 0, leave: 0, tEnter: 0, tP: 0, tLeave: 0 }, tagEl = document.querySelector('.names .tag'), navEl = document.querySelector('.nav');
  /* The field also clears behind the headline itself. */
  var heroH = document.querySelector('.hero h1'), sigH = document.querySelector('.sig h2'), closeH = document.querySelector('.close h2');
  function box(el, at, pad) {
    var r = el ? el.getBoundingClientRect() : null;
    if (!r || r.bottom < 0 || r.top > H || r.width === 0) { boxes[at] = boxes[at + 1] = boxes[at + 2] = boxes[at + 3] = 3; return; }
    boxes[at] = (r.left - pad) / W * 2 - 1; boxes[at + 1] = 1 - (r.bottom + pad) / H * 2; boxes[at + 2] = (r.right + pad) / W * 2 - 1; boxes[at + 3] = 1 - (r.top - pad) / H * 2;
  }

  VG.scene({
    render: function (s) {
      size(s.vw, s.vh);
      var T = s.tracks, P = s.P, t = s.t;
      var A = T.areas || Z, S = T.signal || Z, L = T.land || Z, C = T.close || Z;
      /* The field lights up as the opening hands the page over, not behind it. */
      if (root.classList.contains('vg-intro') && !root.classList.contains('vg-intro-rise')) t0 = null; else if (t0 === null) t0 = t;
      /* Once the solid sections cover the screen the scene goes back to the surface behind them. */
      var surf = L.tEnter >= 0.999;
      var aspect = W / H, narrow = W < 760 || aspect < 1.1;

      /* Depth: 0 at the surface, 1 to 6 at the six areas, 7 at the core. Each area holds, then the camera moves on. */
      var x = A.p * 6, i = Math.min(5, Math.floor(x)), f = x - i;
      var d = surf ? 0 : smooth(0, 1, A.enter) + i + (i < 5 ? smooth(0.56, 1, f) : 0) + smooth(0, 1, S.enter);
      /* The stack starts closing as Signal OS comes up, so it is standing there when the headline seats. */
      var core = surf ? 0 : 0.86 * smooth(0.25, 1, S.enter) + 0.14 * smooth(0, 0.3, S.p);
      if (s.reduced) { d = Math.round(d); core = !surf && S.enter > 0.5 ? 1 : 0; }

      var tx = A.tP * 6, on = (A.tEnter > 0.6 && S.tEnter < 0.35) ? Math.min(5, Math.floor(tx + 0.16)) : -1;
      if (on !== shown) { shown = on; areas.forEach(function (el, n) { el.classList.toggle('on', n === on); }); ticks.forEach(function (el, n) { el.classList.toggle('on', n === on); }); }

      if (surf && C.tEnter <= 0.001) return;      /* fully covered: nothing of the scene shows, so nothing is drawn */
      for (var k = 1; k <= 6; k++) F[k] = smooth(1.0, 0.22, Math.abs(d - k)) * (1 - smooth(6.3, 6.9, d));
      var pitch = lerp(lerp(narrow ? 0.6 : 0.5, 0.17, smooth(0, 0.95, d)), 0.05, smooth(6, 7, d));
      var camY = EYE - d * SP + 1.5 * (1 - smooth(0, 1, d));
      var scale = narrow ? Math.min(1, 0.62 * Math.sqrt(aspect / 0.462)) : Math.min(1.36, 0.8 + aspect * 0.35);
      var offX = narrow ? 0 : 3.0, offY = narrow ? 0.7 : -0.5;

      gl.clearColor(bg[0] / 255, bg[1] / 255, bg[2] / 255, 1); gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform1f(U.uT, t); gl.uniform1f(U.uCore, core);
      gl.uniform1f(U.uDens, lerp(0.34, 1, P.density) * (narrow && !small ? 0.6 : 1));
      gl.uniform1f(U.uPx, H * dpr * (small ? 0.021 : 0.019) * (0.85 + P.volume * 0.3));
      gl.uniform1f(U.uAspect, aspect); gl.uniform1f(U.uPitch, pitch);
      gl.uniform1f(U.uVol, 0.55 + P.volume * 0.9); gl.uniform1f(U.uColor, Math.min(1, P.color * 1.7 + 0.08));
      gl.uniform1f(U.uScale, scale); gl.uniform1f(U.uEye, EYE); gl.uniform1f(U.uDpr, dpr); gl.uniform1f(U.uLane, narrow ? Math.max(2.6, 9 * aspect / 1.6) : 9); gl.uniform1f(U.uIn, s.reduced ? 1 : t0 === null ? 0 : smooth(0, 1.8, t - t0));
      gl.uniform3f(U.uCam, Math.sin(d * 1.1) * 0.45, camY, 6);
      /* As Signal OS lets go the stack rides up with its headline (the screen is 10.26 units tall at the stack's distance). */
      gl.uniform3f(U.uCorePos, 0, EYE - 7 * SP + (narrow ? 0.9 : 0.5) + (s.reduced ? S.tLeave : S.leave) * 10.26, -5);
      gl.uniform3f(U.uAccent, green[0], green[1], green[2]);
      box(surf ? pathsEl : S.tEnter > 0.5 ? sigLine : lede, 0, 14); box(on >= 0 ? nos[on] : surf ? closeH : S.tEnter > 0.5 ? sigH : heroH, 4, on >= 0 ? 8 : 12);
      box(kicks[surf ? 3 : S.tEnter > 0.5 ? 2 : A.tEnter > 0.5 ? 1 : 0], 8, 8); box(on === 1 ? tagEl : null, 12, 6); gl.uniform4fv(U.uBox, boxes);
      gl.uniform1f(U.uTop, 1 - (navEl.getBoundingClientRect().bottom + 4) / H * 2);
      gl.uniform2f(U.uOff, offX, offY); gl.uniform1fv(U.uF, F);
      gl.drawArrays(gl.POINTS, 0, N);
    }
  });
})();
