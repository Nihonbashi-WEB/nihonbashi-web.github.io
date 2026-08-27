/* スクロールで要素をふわっと表示する（控えめな演出） */
(function () {
  var targets = document.querySelectorAll('[data-reveal]');
  if (!targets.length) return;

  // アニメを避ける設定なら、そのまま全部表示して終了
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce || !('IntersectionObserver' in window)) {
    targets.forEach(function (el) { el.classList.add('is-visible'); });
    return;
  }

  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        io.unobserve(entry.target); // 一度表示したら監視をやめる
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

  targets.forEach(function (el) { io.observe(el); });
})();
