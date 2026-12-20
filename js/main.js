/* Menu mobile + barre de navigation qui s'affiche au défilement. */
(function () {
  'use strict';
  var nav = document.getElementById('nav'), btn = document.getElementById('burger'), menu = document.getElementById('menu');
  if (!nav || !btn || !menu) return;
  function toggle(open) {
    btn.setAttribute('aria-expanded', open);
    btn.setAttribute('aria-label', open ? 'Fermer le menu' : 'Ouvrir le menu');
    menu.classList.toggle('open', open);
    document.body.classList.toggle('lock', open);
  }
  btn.addEventListener('click', function () { toggle(btn.getAttribute('aria-expanded') !== 'true'); });
  menu.addEventListener('click', function (e) { if (e.target.closest('a')) toggle(false); });
  addEventListener('keydown', function (e) { if (e.key === 'Escape') { toggle(false); btn.focus(); } });
  matchMedia('(min-width:861px)').addEventListener('change', function (e) { if (e.matches) toggle(false); });
  function onScroll() { nav.classList.toggle('solid', scrollY > innerHeight * .6); }
  addEventListener('scroll', onScroll, { passive: true }); onScroll();
})();
