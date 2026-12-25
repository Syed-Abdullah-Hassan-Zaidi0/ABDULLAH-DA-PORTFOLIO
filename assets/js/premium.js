/* Premium theme toggle, scroll progress and experience */
(function () {
  var root = document.documentElement;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Theme toggle ---------- */
  var toggle = document.getElementById('theme-toggle');
  function setTheme(t) {
    root.setAttribute('data-theme', t);
    try { localStorage.setItem('theme', t); } catch (e) {}
    if (toggle) toggle.setAttribute('aria-label', t === 'dark' ? 'Switch to light mode' : 'Switch to dark mode');
  }
  if (toggle) {
    setTheme(root.getAttribute('data-theme') || 'light');
    toggle.addEventListener('click', function () {
      setTheme(root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark');
    });
  }

  /* ---------- Scroll progress ---------- */
  var bar = document.querySelector('.scroll-progress');
  if (bar) {
    var onScroll = function () {
      var h = document.documentElement.scrollHeight - window.innerHeight;
      bar.style.transform = 'scaleX(' + (h > 0 ? window.scrollY / h : 0) + ')';
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  /* ---------- Experience: tabs, reveal, counters ---------- */
  (function () {
    var tabs = Array.prototype.slice.call(document.querySelectorAll('.xp__tab'));
    var ind = document.querySelector('.xp__tab-indicator');
    if (!tabs.length) return;
    function moveInd(tab) {
      if (!ind || !tab) return;
      ind.style.width = tab.offsetWidth + 'px';
      ind.style.transform = 'translateX(' + tab.offsetLeft + 'px)';
    }
    function select(tab, focus) {
      tabs.forEach(function (t) {
        var on = t === tab, panel = document.getElementById(t.getAttribute('aria-controls'));
        t.classList.toggle('is-active', on);
        t.setAttribute('aria-selected', on ? 'true' : 'false');
        t.setAttribute('tabindex', on ? '0' : '-1');
        if (panel) { panel.hidden = !on; panel.classList.toggle('is-active', on); }
        if (on && panel) revealIn(panel);
      });
      if (focus) tab.focus();
      requestAnimationFrame(function () { moveInd(tab); });
    }
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { select(t); });
      t.addEventListener('keydown', function (e) {
        var k = e.key, n = null;
        if (k === 'ArrowRight') n = tabs[(i + 1) % tabs.length];
        if (k === 'ArrowLeft') n = tabs[(i - 1 + tabs.length) % tabs.length];
        if (k === 'Home') n = tabs[0];
        if (k === 'End') n = tabs[tabs.length - 1];
        if (n) { e.preventDefault(); select(n, true); }
      });
    });
    window.addEventListener('resize', function () { moveInd(document.querySelector('.xp__tab.is-active')); });
    window.addEventListener('load', function () { moveInd(document.querySelector('.xp__tab.is-active')); });
    moveInd(document.querySelector('.xp__tab.is-active'));

    // Reveal cards on scroll + count numbers
    var items = document.querySelectorAll('#experience .tl-item, #experience .cert');
    items.forEach(function (el, i) { el.classList.add('reveal'); el.style.transitionDelay = (i % 3) * 0.12 + 's'; });
    function countIn(root) {
      root.querySelectorAll('[data-count]').forEach(function (el) {
        if (el.dataset.done) return; el.dataset.done = '1';
        var target = +el.getAttribute('data-count'), suf = el.getAttribute('data-suffix') || '', t0 = null;
        (function step(ts) {
          if (!t0) t0 = ts;
          var p = Math.min((ts - t0) / (reduce ? 1 : 1400), 1), e = 1 - Math.pow(1 - p, 3);
          el.textContent = Math.round(target * e).toLocaleString('en-US') + suf;
          if (p < 1) requestAnimationFrame(step);
        })(performance.now());
      });
    }
    var io = 'IntersectionObserver' in window ? new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('is-in'); countIn(en.target); io.unobserve(en.target); } });
    }, { threshold: 0.15 }) : null;
    items.forEach(function (el) { if (io) io.observe(el); else { el.classList.add('is-in'); countIn(el); } });
    function revealIn(panel) {
      panel.querySelectorAll('.reveal').forEach(function (el) {
        if (el.getBoundingClientRect().top < window.innerHeight) { el.classList.add('is-in'); countIn(el); }
      });
    }
  })();
})();
