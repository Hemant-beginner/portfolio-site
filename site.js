(function () {
  'use strict';

  var root = document.documentElement;

  /* ---------- theme ---------- */
  var toggle = document.getElementById('themeToggle');
  function label() {
    if (!toggle) return;
    var dark = root.dataset.theme === 'dark';
    toggle.querySelector('.theme-label').textContent = dark ? 'Light' : 'Dark';
    toggle.setAttribute('aria-label', dark ? 'Switch to light theme' : 'Switch to dark theme');
  }
  if (toggle) {
    label();
    toggle.addEventListener('click', function () {
      var next = root.dataset.theme === 'dark' ? 'light' : 'dark';
      root.dataset.theme = next;
      try { localStorage.setItem('hc-theme', next); } catch (e) {}
      label();
    });
  }

  /* ---------- preloader (first visit only) ---------- */
  var pre = document.querySelector('.preloader');
  if (pre) {
    var seen = false;
    try { seen = sessionStorage.getItem('hc-seen') === '1'; } catch (e) {}
    if (seen) {
      pre.classList.add('done');
    } else {
      window.setTimeout(function () {
        pre.classList.add('done');
        try { sessionStorage.setItem('hc-seen', '1'); } catch (e) {}
      }, 1500);
    }
  }

  /* ---------- scroll reveals ---------- */
  var reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('is-in'); });
  }

  /* ---------- active nav ---------- */
  var here = location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav a').forEach(function (a) {
    var href = a.getAttribute('href');
    if (href === here) a.setAttribute('aria-current', 'page');
  });

  /* ---------- cinematic stage: scroll progress per scene ---------- */
  var stage = document.querySelector('.stage');
  if (!stage) return;

  var scenes = Array.prototype.slice.call(stage.querySelectorAll('.scene'));
  var bar = stage.querySelector('.stage-progress i');
  var playBtn = document.getElementById('playBtn');
  var skipBtn = document.getElementById('skipBtn');
  var playing = false;
  var raf = null;
  var current = 0;

  function clamp(v) { return Math.max(0, Math.min(1, v)); }

  function sceneProgress() {
    var vh = window.innerHeight;
    scenes.forEach(function (s) {
      var r = s.getBoundingClientRect();
      var p = clamp(1 - Math.abs((r.top + r.height / 2) - vh / 2) / (vh * 0.85));
      s.style.setProperty('--p', p.toFixed(3));
    });
    if (bar) {
      var sr = stage.getBoundingClientRect();
      var total = sr.height - window.innerHeight;
      var done = clamp(-sr.top / (total || 1));
      bar.style.setProperty('--sp', (done * 100).toFixed(1) + '%');
      bar.style.width = (done * 100).toFixed(1) + '%';
    }
  }

  function onScroll() {
    if (raf) return;
    raf = window.requestAnimationFrame(function () { raf = null; sceneProgress(); updateControls(); });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  sceneProgress();
  updateControls();
  window.addEventListener('scroll', updateControls, { passive: true });
  window.addEventListener('resize', updateControls);

  /* ---------- play / pause / skip ---------- */
  function scrollToScene(i) {
    if (i >= scenes.length) { stop(); if (skipBtn) skipBtn.click(); return; }
    var top = scenes[i].getBoundingClientRect().top + window.scrollY;
    window.scrollTo({ top: top, behavior: 'smooth' });
  }

  function stop() {
    playing = false;
    if (playBtn) playBtn.textContent = 'Play chapter';
    if (raf) { cancelAnimationFrame(raf); raf = null; }
  }

  if (playBtn) {
    playBtn.addEventListener('click', function () {
      if (playing) { stop(); return; }
      playing = true;
      playBtn.textContent = 'Pause';
      var i = 0;
      (function step() {
        if (!playing) return;
        scrollToScene(i);
        i += 1;
        window.setTimeout(step, 5200);
      })();
    });
  }

  if (skipBtn) {
    skipBtn.addEventListener('click', function () {
      stop();
      var target = document.getElementById('portfolio');
      var header = document.querySelector('.site-header');
      if (target) {
        var offset = header ? header.offsetHeight : 0;
        window.scrollTo({ top: target.getBoundingClientRect().top + window.scrollY - offset, behavior: 'smooth' });
      }
    });
  }

  var controls = document.querySelector('.stage-controls');

  function updateControls() {
    if (!controls) return;
    var bottom = stage.getBoundingClientRect().bottom;
    controls.classList.toggle('is-hidden', bottom < window.innerHeight * 0.85);
  }

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && skipBtn) skipBtn.click();
    if (e.key === ' ' && playBtn && document.activeElement === document.body) {
      e.preventDefault();
      playBtn.click();
    }
  });
})();
