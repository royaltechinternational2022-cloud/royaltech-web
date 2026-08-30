/* ============================================================
   SwiftSync — Sub-page runtime
   A deliberately small subset of the home-page kernel: no WebGL,
   no assistant, no command palette — just identity and polish.
   ============================================================ */
(function () {
  'use strict';
  var U = window.RTUI;
  if (!U) return;

  function init() {
    var y = document.getElementById('yr');
    if (y) y.textContent = new Date().getFullYear();

    U.cursor();
    U.magnetic();
    U.nav();
    U.anchors();
    U.observe(document);
    U.theme();
    U.scroller();

    var spot = document.getElementById('spot');
    if (spot) {
      addEventListener('mousemove', function (e) {
        spot.style.setProperty('--mx', (e.clientX / innerWidth * 100) + '%');
        spot.style.setProperty('--my', (e.clientY / innerHeight * 100) + '%');
      }, { passive: true });
    }

    var sound = document.getElementById('soundBtn');
    if (sound) sound.addEventListener('click', function (e) {
      var on = U.Sound.toggle();
      e.currentTarget.setAttribute('aria-pressed', String(on));
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
