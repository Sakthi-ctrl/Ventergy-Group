(function () {
  'use strict';
  var root = document.documentElement, btn = document.querySelector('.menu-btn'), menu = document.getElementById('menu');
  var word = btn ? btn.querySelector('.menu-word') : null, open = false, timer = 0;
  function set(on) {
    if (!btn || !menu || on === open) return;
    open = on; clearTimeout(timer);
    btn.setAttribute('aria-expanded', on ? 'true' : 'false');
    if (word) word.textContent = on ? 'Close' : 'Menu';
    root.classList.toggle('menu-open', on);
    [].forEach.call(document.querySelectorAll('main, footer'), function (n) { n.inert = on; });   /* the page behind is out of reach while the menu is open */
    if (on) { menu.hidden = false; menu.offsetWidth; menu.classList.add('open'); var a = menu.querySelector('a'); if (a) a.focus({ preventScroll: true }); }
    else { menu.classList.remove('open'); timer = setTimeout(function () { menu.hidden = true; }, 220); }
  }
  if (btn && menu) {
    btn.addEventListener('click', function () { set(!open); });
    menu.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('a')) set(false); });
    document.addEventListener('keydown', function (e) {
      if (!open) return;
      if (e.key === 'Escape') { set(false); btn.focus(); return; }
      if (e.key !== 'Tab') return;                       /* keep the keyboard inside the open menu and its button */
      var f = [btn].concat([].slice.call(menu.querySelectorAll('a'))), i = f.indexOf(document.activeElement);
      if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); }
    });
    if (window.matchMedia) { var wide = matchMedia('(min-width: 901px)'); (wide.addEventListener ? wide.addEventListener.bind(wide, 'change') : wide.addListener.bind(wide))(function (e) { if (e.matches) set(false); }); }
  }

  var nav = document.querySelector('.nav'), solids = [].slice.call(document.querySelectorAll('.land, .foot, [data-solid]')), wait = false, was = null;
  function check() {
    wait = false;
    var h = nav ? nav.offsetHeight : 76, on = false;
    for (var i = 0; i < solids.length; i++) { var r = solids[i].getBoundingClientRect(); if (r.top <= h - 1 && r.bottom > h * 0.5) { on = true; break; } }
    if (on !== was) { was = on; root.classList.toggle('solid', on); }
  }
  function ask() { if (!wait) { wait = true; requestAnimationFrame(check); } }
  if (nav && solids.length) { addEventListener('scroll', ask, { passive: true }); addEventListener('resize', ask); addEventListener('load', ask); check(); }
})();
