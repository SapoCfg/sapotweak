// Animazioni dello stile "Fluido" (dic 2026), le stesse dell'app SapoTweak 3.0:
// luce che segue il mouse, riquadri che si inclinano in 3D, pulsante principale "magnetico",
// comparsa dei riquadri con un piccolo rimbalzo, barra di lettura in alto. Rispetta "riduci movimento".
(function () {
  'use strict';
  var root = document.documentElement;
  var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var touch = window.matchMedia && window.matchMedia('(hover: none)').matches;
  root.classList.add('fl-js');

  var CARDS = '.price-card, .step, .product-bridge-card, .benchmark-shell, .gain-card, .review-card, .card, .plan, .trust-card, .terms-card, .support-choice, .tip, .panel, .key-box, .accordion-item, .faq-item, .app-media, .resolution-shell';
  var TILT = '.price-card, .step, .product-bridge-card, .gain-card, .plan, .trust-card, .support-choice, .card:not(.wide)';
  var PRIMARY = 'a.cta:not(.secondary), button.cta:not(.secondary), .btn.primary, .plan-cta, a.btn:not(.ghost):not(.secondary)';

  function ready(fn) { if (document.readyState !== 'loading') fn(); else document.addEventListener('DOMContentLoaded', fn); }

  ready(function () {
    var cards = document.querySelectorAll(CARDS);
    for (var i = 0; i < cards.length; i++) cards[i].classList.add('fl-glare');
    if (!reduced && !touch) {
      var tilts = document.querySelectorAll(TILT);
      for (var t = 0; t < tilts.length; t++) {
        // niente inclinazione sui riquadri molto grandi: sarebbe troppo
        if (tilts[t].offsetWidth < 620) tilts[t].classList.add('fl-tilt');
      }
    }

    // Comparsa con rimbalzo: riquadri senza "reveal" della pagina, in sequenza dentro lo stesso contenitore.
    if (!reduced && 'IntersectionObserver' in window) {
      var pops = document.querySelectorAll(CARDS + ', .section-head, .hero-copy > *, .reveal');
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          if (!e.isIntersecting) return;
          e.target.classList.add('fl-in');
          io.unobserve(e.target);
        });
      }, { rootMargin: '0px 0px -6% 0px', threshold: 0.08 });
      var perParent = new Map();
      for (var p = 0; p < pops.length; p++) {
        var el = pops[p];
        if (el.closest('.reviews-track')) continue; // il carosello si muove da solo
        if (el.parentElement && el.parentElement.closest('.fl-pop, .reveal')) continue; // gia animato dal contenitore
        var n = perParent.get(el.parentElement) || 0;
        perParent.set(el.parentElement, n + 1);
        el.style.setProperty('--fl-d', Math.min(n, 6) * 70 + 'ms');
        if (!el.classList.contains('reveal')) el.classList.add('fl-pop');
        io.observe(el);
      }
    }

    // Barra di lettura in alto.
    var bar = document.createElement('div');
    bar.className = 'fl-progress';
    bar.setAttribute('aria-hidden', 'true');
    document.body.appendChild(bar);
    var onScroll = function () {
      var max = document.documentElement.scrollHeight - innerHeight;
      bar.style.setProperty('--fl-p', max > 0 ? (scrollY / max).toFixed(4) : 0);
    };
    addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    // Particelle quando si preme un pulsante principale (si vedono prima che la pagina cambi).
    if (!reduced) document.addEventListener('pointerdown', function (e) {
      var b = e.target.closest && e.target.closest(PRIMARY);
      if (!b) return;
      var r = b.getBoundingClientRect();
      var cx = e.clientX || r.left + r.width / 2, cy = e.clientY || r.top + r.height / 2;
      for (var k = 0; k < 14; k++) {
        var s = document.createElement('span');
        s.className = 'fl-particle';
        s.style.left = cx + 'px'; s.style.top = cy + 'px';
        document.body.appendChild(s);
        var a = Math.PI * 2 * k / 14 + Math.random() * .4, d = 34 + Math.random() * 46;
        var an = s.animate([{ transform: 'translate(0,0) scale(1)', opacity: 1 }, { transform: 'translate(' + Math.cos(a) * d + 'px,' + (Math.sin(a) * d + 14) + 'px) scale(0)', opacity: 0 }], { duration: 650 + Math.random() * 300, easing: 'cubic-bezier(.1,.8,.3,1)' });
        an.onfinish = (function (x) { return function () { x.remove(); }; })(s);
      }
    }, { passive: true });
  });

  // Effetti del mouse, un solo ascoltatore e un solo disegno per fotogramma.
  if (touch) return;
  var last = null, raf = 0, tilting = null, magnet = null;
  addEventListener('pointermove', function (e) { last = e; if (!raf) raf = requestAnimationFrame(frame); }, { passive: true });
  function frame() {
    raf = 0;
    var e = last; if (!e) return;
    root.style.setProperty('--gx', e.clientX + 'px');
    root.style.setProperty('--gy', e.clientY + 'px');
    document.body.style.setProperty('--gx', e.clientX + 'px');
    document.body.style.setProperty('--gy', e.clientY + 'px');
    var tg = e.target && e.target.closest ? e.target : null;
    var card = tg && tg.closest('.fl-glare');
    if (card) {
      var r = card.getBoundingClientRect();
      card.style.setProperty('--mx', (e.clientX - r.left) + 'px');
      card.style.setProperty('--my', (e.clientY - r.top) + 'px');
    }
    if (reduced) return;
    var tl = tg && tg.closest('.fl-tilt');
    if (tilting && tilting !== tl) { tilting.classList.remove('fl-tilting'); tilting.style.transform = ''; }
    tilting = tl;
    if (tl) {
      var q = tl.getBoundingClientRect();
      var x = (e.clientX - q.left) / q.width - .5, y = (e.clientY - q.top) / q.height - .5;
      tl.classList.add('fl-tilting');
      tl.style.transform = 'perspective(1000px) rotateX(' + (-y * 6).toFixed(2) + 'deg) rotateY(' + (x * 8).toFixed(2) + 'deg) translateZ(4px)';
    }
    var mg = tg && tg.closest(PRIMARY);
    if (magnet && magnet !== mg) magnet.style.translate = '';
    magnet = mg;
    if (mg) {
      var m = mg.getBoundingClientRect();
      mg.style.translate = ((e.clientX - m.left - m.width / 2) * .16).toFixed(1) + 'px ' + ((e.clientY - m.top - m.height / 2) * .28).toFixed(1) + 'px';
    }
  }
})();
