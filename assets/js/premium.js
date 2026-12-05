/* Premium theme toggle, scroll progress and live analytics dashboard */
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

  /* ---------- About: live results ---------- */
  (function () {
    var box = document.getElementById('about-results');
    var nums = document.querySelectorAll('#about [data-count]');
    function run() {
      if (box) box.classList.add('is-live');
      nums.forEach(function (el) {
        var target = +el.getAttribute('data-count'), pre = el.getAttribute('data-prefix') || '', suf = el.getAttribute('data-suffix') || '';
        var t0 = null, dur = reduce ? 1 : 1500;
        (function step(ts) {
          if (!t0) t0 = ts;
          var p = Math.min((ts - t0) / dur, 1), e = 1 - Math.pow(1 - p, 3);
          el.textContent = pre + Math.round(target * e).toLocaleString('en-US') + suf;
          if (p < 1) requestAnimationFrame(step);
        })(performance.now());
      });
    }
    var about = document.getElementById('about');
    if (about && 'IntersectionObserver' in window) {
      new IntersectionObserver(function (en, obs) {
        if (en[0].isIntersecting) { run(); obs.disconnect(); }
      }, { threshold: 0.25 }).observe(about);
    } else { run(); }

    var now = document.getElementById('now-text');
    var lines = [
      'Building Personal AI Data Analyst with Streamlit + Ollama',
      'Preparing for Microsoft Power BI Data Analyst (PL-300)',
      'Completing the Google Advanced Data Analytics Certificate',
      'Open to remote and on-site Data Analyst roles'
    ];
    var li = 0;
    if (now && !reduce) setInterval(function () {
      now.classList.add('is-out');
      setTimeout(function () { li = (li + 1) % lines.length; now.textContent = lines[li]; now.classList.remove('is-out'); }, 400);
    }, 3800);
  })();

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

  /* ---------- Dashboard ---------- */
  var dash = document.getElementById('dash');
  if (!dash) return;

  var fmt = function (n) { return Math.round(n).toLocaleString('en-US'); };
  var timers = [];
  var started = false;

  // Clock
  var clock = document.getElementById('dash-clock');
  function tick() { if (clock) clock.textContent = new Date().toLocaleTimeString('en-GB'); }
  tick(); setInterval(tick, 1000);

  // Count-up KPIs
  function countUp() {
    dash.querySelectorAll('[data-count]').forEach(function (el) {
      var target = +el.getAttribute('data-count'), pre = el.getAttribute('data-prefix') || '', suf = el.getAttribute('data-suffix') || '';
      var t0 = null, dur = reduce ? 1 : 1600;
      function step(ts) {
        if (!t0) t0 = ts;
        var p = Math.min((ts - t0) / dur, 1), e = 1 - Math.pow(1 - p, 3);
        el.textContent = pre + fmt(target * e) + suf;
        if (p < 1) requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
    });
  }

  // Line chart (live)
  var W = 600, H = 220, PAD_T = 30, PAD_B = 18, N = 24;
  var data = [], v = 52;
  for (var i = 0; i < N; i++) { data.push(Math.max(22, Math.min(92, 30 + i * 2.2 + Math.sin(i / 1.6) * 7 + (Math.random() - 0.5) * 8))); }
  function y(val) { return PAD_T + (1 - val / 100) * (H - PAD_T - PAD_B); }
  function x(i) { return (i / (N - 1)) * W; }
  function smooth(pts) {
    var d = 'M' + pts[0][0].toFixed(1) + ' ' + pts[0][1].toFixed(1);
    for (var i = 0; i < pts.length - 1; i++) {
      var p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
      var c1x = p1[0] + (p2[0] - p0[0]) / 6, c1y = p1[1] + (p2[1] - p0[1]) / 6;
      var c2x = p2[0] - (p3[0] - p1[0]) / 6, c2y = p2[1] - (p3[1] - p1[1]) / 6;
      d += ' C' + c1x.toFixed(1) + ' ' + c1y.toFixed(1) + ' ' + c2x.toFixed(1) + ' ' + c2y.toFixed(1) + ' ' + p2[0].toFixed(1) + ' ' + p2[1].toFixed(1);
    }
    return d;
  }
  var lcLine = document.getElementById('lc-line'), lcArea = document.getElementById('lc-area'),
      lcFc = document.getElementById('lc-forecast'), dot = document.getElementById('lc-dot'), ring = document.getElementById('lc-ring');
  function drawLine() {
    var pts = data.map(function (d, i) { return [x(i), y(d)]; });
    var d = smooth(pts);
    lcLine.setAttribute('d', d);
    lcArea.setAttribute('d', d + ' L' + W + ' ' + (H - PAD_B) + ' L0 ' + (H - PAD_B) + ' Z');
    var fc = data.map(function (d, i) { return [x(i), y(Math.min(98, d * 0.92 + 8 + Math.sin(i / 2) * 2))]; });
    lcFc.setAttribute('d', smooth(fc));
    var last = pts[pts.length - 1];
    [dot, ring].forEach(function (c) { c.setAttribute('cx', last[0] - 2); c.setAttribute('cy', last[1]); });
  }
  drawLine();
  function pushPoint() {
    var last = data[data.length - 1];
    var next = last + (Math.random() - 0.42) * 14;
    if (next > 90) next -= 22; if (next < 28) next += 16;
    data.shift(); data.push(next); drawLine();
  }

  // Bars
  var barEls = dash.querySelectorAll('.bars__bar');
  function setBars(jitter) {
    barEls.forEach(function (b) {
      var base = +b.getAttribute('data-base');
      var val = Math.max(15, Math.min(98, base + (jitter ? (Math.random() - 0.5) * 18 : 0)));
      b.style.height = val + '%';
      b.setAttribute('data-v', fmt(val * 12));
    });
  }

  // Donut
  var C = 2 * Math.PI * 48;
  var donutSegs = dash.querySelectorAll('#donut circle:not(.track)');
  var legend = dash.querySelectorAll('#donut-legend em');
  function setDonut(jitter) {
    var low = 58 + (jitter ? (Math.random() - 0.5) * 8 : 0), med = 27 + (jitter ? (Math.random() - 0.5) * 6 : 0), high = 100 - low - med;
    var vals = [low, med, high], off = 0;
    donutSegs.forEach(function (c, i) {
      var len = C * vals[i] / 100;
      c.style.strokeDasharray = Math.max(0, len - 2) + ' ' + C;
      c.style.strokeDashoffset = -off;
      off += len;
      legend[i].textContent = Math.round(vals[i]) + '%';
    });
  }
  donutSegs.forEach(function (c) { c.style.strokeDasharray = '0 ' + C; });

  // Meters
  function setMeters() {
    dash.querySelectorAll('[data-meter]').forEach(function (b) {
      var v = +b.getAttribute('data-meter');
      b.closest('.meter').querySelector('.meter__fill').style.width = (v * 100) + '%';
      var t0 = null;
      (function step(ts) {
        if (!t0) t0 = ts;
        var p = Math.min((ts - t0) / 1400, 1);
        b.textContent = (v * p * 100).toFixed(0) + '%';
        if (p < 1) requestAnimationFrame(step);
      })(performance.now());
    });
  }

  // Event feed
  var feed = document.getElementById('feed');
  var events = [
    ['bx-check-circle', 'var(--p-good)', 'ETL job finished · 7,043 rows loaded'],
    ['bx-brain', 'var(--p-accent-3)', 'Churn model re-scored customer base'],
    ['bx-bar-chart-alt-2', '#f2c811', 'Power BI dashboard refreshed'],
    ['bx-error', 'var(--p-warn)', 'Anomaly flagged in usage spike'],
    ['bx-trending-up', 'var(--p-accent)', 'Upsell list updated · 412 high-priority'],
    ['bx-bot', 'var(--p-accent-2)', 'LLM generated weekly insight summary'],
    ['bx-data', 'var(--p-accent)', 'SQL cohort query completed'],
    ['bx-shield-quarter', 'var(--p-good)', 'Data quality checks passed']
  ];
  var ev = 0;
  function pushEvent() {
    var e = events[ev++ % events.length];
    var li = document.createElement('li');
    li.style.setProperty('--c', e[1]);
    li.innerHTML = "<i class='bx " + e[0] + "'></i><span></span><time></time>";
    li.querySelector('span').textContent = e[2];
    li.querySelector('time').textContent = new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    feed.insertBefore(li, feed.firstChild);
    while (feed.children.length > 4) feed.removeChild(feed.lastChild);
  }

  // Pipeline highlight
  var steps = dash.querySelectorAll('.pipeline__step'), si = 0;
  function stepPipeline() {
    steps.forEach(function (s) { s.classList.remove('is-active'); });
    steps[si++ % steps.length].classList.add('is-active');
  }

  function start() {
    if (started) return; started = true;
    dash.classList.add('is-live');
    countUp(); setBars(false); setDonut(false); setMeters();
    for (var k = 0; k < 3; k++) pushEvent();
    stepPipeline();
    if (reduce) return;
    timers.push(setInterval(pushPoint, 2200));
    timers.push(setInterval(function () { setBars(true); }, 3200));
    timers.push(setInterval(function () { setDonut(true); }, 4200));
    timers.push(setInterval(pushEvent, 2800));
    timers.push(setInterval(stepPipeline, 1400));
  }

  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (entries, obs) {
      entries.forEach(function (en) { if (en.isIntersecting) { start(); obs.disconnect(); } });
    }, { threshold: 0.2 }).observe(dash);
  } else { start(); }
})();
