/* にじいろ英会話教室 — ナビ開閉 と お問い合わせフォーム送信 */
(function () {
  'use strict';

  /* --- モバイルナビの開閉 --- */
  var toggle = document.querySelector('.nav-toggle');
  var nav = document.getElementById('site-nav');

  function closeNav() {
    if (!toggle || !nav) return;
    toggle.setAttribute('aria-expanded', 'false');
    nav.classList.remove('is-open');
  }

  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      var open = toggle.getAttribute('aria-expanded') === 'true';
      toggle.setAttribute('aria-expanded', String(!open));
      nav.classList.toggle('is-open', !open);
    });
    nav.addEventListener('click', function (e) {
      if (e.target.closest('a')) closeNav();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') closeNav();
    });
    window.addEventListener('resize', function () {
      if (window.innerWidth >= 820) closeNav();
    });
  }

  /* --- お問い合わせフォーム（Web3Forms へ非同期送信） --- */
  var form = document.getElementById('contact-form');
  if (form) {
    var status = document.getElementById('form-status');
    var button = form.querySelector('button[type="submit"]');

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var payload = JSON.stringify(Object.fromEntries(new FormData(form)));
      var original = button.textContent;

      status.className = 'form-status';
      status.textContent = '';
      button.disabled = true;
      button.textContent = '送信中…';

      fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: payload
      })
        .then(function (res) { return res.json(); })
        .then(function (data) {
          if (data.success) {
            form.reset();
            status.textContent = 'お申し込みありがとうございます。2営業日以内にご連絡します。';
            status.classList.add('is-ok');
          } else {
            throw new Error(data.message || '送信に失敗しました');
          }
        })
        .catch(function () {
          status.textContent = '送信に失敗しました。お手数ですが 03-1234-5678 までお電話ください。';
          status.classList.add('is-err');
        })
        .finally(function () {
          button.disabled = false;
          button.textContent = original;
        });
    });
  }
})();
