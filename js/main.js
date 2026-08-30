(function () {
  'use strict';

  var root = document.documentElement;
  var THEME_KEY = 'nbw-theme';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hasIO = 'IntersectionObserver' in window;

  /* ---- テーマ切り替え（ダーク/ライト） ---- */
  var toggle = document.getElementById('themeToggle');
  var toggleLabel = document.getElementById('themeToggleLabel');
  var mqDark = window.matchMedia('(prefers-color-scheme: dark)');

  function currentTheme() {
    return root.getAttribute('data-theme') || (mqDark.matches ? 'dark' : 'light');
  }
  function updateLabel() {
    if (toggleLabel) toggleLabel.textContent = currentTheme() === 'dark' ? 'light' : 'dark';
  }
  try {
    var saved = localStorage.getItem(THEME_KEY);
    if (saved === 'dark' || saved === 'light') root.setAttribute('data-theme', saved);
  } catch (e) {}
  updateLabel();
  if (toggle) {
    toggle.addEventListener('click', function () {
      var next = currentTheme() === 'dark' ? 'light' : 'dark';
      root.setAttribute('data-theme', next);
      try { localStorage.setItem(THEME_KEY, next); } catch (e) {}
      updateLabel();
    });
  }

  /* ---- スクロール表示 ---- */
  var revealEls = Array.prototype.slice.call(document.querySelectorAll('.reveal'));
  if (reduce || !hasIO) {
    revealEls.forEach(function (el) { el.classList.add('is-in'); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -6% 0px' });
    revealEls.forEach(function (el) { io.observe(el); });
  }

  /* ---- Lighthouse スコアのカウントアップ ---- */
  var statsBlocks = Array.prototype.slice.call(document.querySelectorAll('.stats'));
  function runCount(block) {
    var nums = Array.prototype.slice.call(block.querySelectorAll('.stat-num[data-to]'));
    nums.forEach(function (el) {
      var to = parseInt(el.getAttribute('data-to'), 10) || 0;
      if (reduce) { el.textContent = to; return; }
      var start = performance.now();
      var duration = 700;
      (function step(now) {
        var p = Math.min((now - start) / duration, 1);
        el.textContent = Math.round(to * (1 - Math.pow(1 - p, 3)));
        if (p < 1) requestAnimationFrame(step);
      })(performance.now());
    });
  }
  if (statsBlocks.length) {
    if (!hasIO || reduce) {
      statsBlocks.forEach(runCount);
    } else {
      var io2 = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) { runCount(entry.target); io2.unobserve(entry.target); }
        });
      }, { threshold: 0.4 });
      statsBlocks.forEach(function (el) { io2.observe(el); });
    }
  }

  /* ---- ナビゲーションのスクロールスパイ ---- */
  var navLinks = Array.prototype.slice.call(document.querySelectorAll('.global-nav a[href^="#"]'));
  if (navLinks.length && hasIO) {
    var linkMap = {};
    navLinks.forEach(function (a) { linkMap[a.getAttribute('href').slice(1)] = a; });
    var sections = Array.prototype.slice.call(document.querySelectorAll('main section[id]'));
    var io3 = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        var link = linkMap[entry.target.id];
        if (!link) return;
        if (entry.isIntersecting) {
          navLinks.forEach(function (a) { a.classList.remove('is-active'); });
          link.classList.add('is-active');
        }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    sections.forEach(function (sec) { io3.observe(sec); });
  }

  /* ---- お問い合わせフォーム（Ajax送信 + 成功/失敗表示） ---- */
  var form = document.querySelector('.contact-form');
  if (form) {
    var successEl = form.querySelector('.form-success');
    var errorEl = form.querySelector('.form-error');
    var submitBtn = form.querySelector('button[type="submit"]');

    form.addEventListener('submit', function (event) {
      event.preventDefault();
      if (errorEl) errorEl.classList.remove('is-visible');
      if (successEl) successEl.classList.remove('is-visible');
      if (submitBtn) { submitBtn.disabled = true; submitBtn.textContent = '送信中…'; }

      var data = new FormData(form);
      fetch(form.action, {
        method: 'POST',
        body: data,
        headers: { Accept: 'application/json' }
      })
        .then(function (res) { return res.json().catch(function () { return {}; }); })
        .then(function (json) {
          if (json && json.success) {
            form.reset();
            if (successEl) successEl.classList.add('is-visible');
          } else if (errorEl) {
            errorEl.classList.add('is-visible');
          }
        })
        .catch(function () {
          if (errorEl) errorEl.classList.add('is-visible');
        })
        .finally(function () {
          if (submitBtn) { submitBtn.disabled = false; submitBtn.textContent = '送信する'; }
        });
    });
  }
})();
