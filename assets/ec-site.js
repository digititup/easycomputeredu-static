/* Easy Computer Education — small site helpers: course filter, course image gallery, lightbox. */
(function () {
  function ready(fn) { if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fn); else fn(); }

  /* ---------- lightbox ---------- */
  var lb, lbImg, lbCap, lbList = [], lbIdx = 0;
  function buildLb() {
    lb = document.createElement('div');
    lb.className = 'ec-lb'; lb.hidden = true;
    lb.innerHTML = '<button class="ec-lb__close" aria-label="Close">×</button><button class="ec-lb__nav ec-lb__prev" aria-label="Previous">‹</button>' +
      '<figure><img alt=""><figcaption></figcaption></figure><button class="ec-lb__nav ec-lb__next" aria-label="Next">›</button>';
    document.body.appendChild(lb);
    lbImg = lb.querySelector('img'); lbCap = lb.querySelector('figcaption');
    lb.addEventListener('click', function (e) { if (e.target === lb || e.target.classList.contains('ec-lb__close')) closeLb(); });
    lb.querySelector('.ec-lb__prev').onclick = function () { show(lbIdx - 1); };
    lb.querySelector('.ec-lb__next').onclick = function () { show(lbIdx + 1); };
    document.addEventListener('keydown', function (e) {
      if (lb.hidden) return;
      if (e.key === 'Escape') closeLb(); if (e.key === 'ArrowLeft') show(lbIdx - 1); if (e.key === 'ArrowRight') show(lbIdx + 1);
    });
  }
  function show(i) {
    lbIdx = (i + lbList.length) % lbList.length;
    lbImg.src = lbList[lbIdx].src; lbCap.textContent = lbList[lbIdx].cap || '';
    lb.classList.toggle('is-single', lbList.length < 2);
  }
  function openLb(list, i) { if (!lb) buildLb(); lbList = list; show(i); lb.hidden = false; document.documentElement.style.overflow = 'hidden'; }
  function closeLb() { lb.hidden = true; document.documentElement.style.overflow = ''; }

  ready(function () {
    document.querySelectorAll('[data-ec-lightbox]').forEach(function (box) {
      var links = [].slice.call(box.querySelectorAll('a[href]'));
      var list = links.map(function (a) { return { src: a.getAttribute('href'), cap: a.getAttribute('data-caption') }; });
      links.forEach(function (a, i) { a.addEventListener('click', function (e) { e.preventDefault(); openLb(list, i); }); });
    });

    /* ---------- course page image gallery ---------- */
    document.querySelectorAll('.woocommerce-product-gallery').forEach(function (g) {
      var items = [].slice.call(g.querySelectorAll('.woocommerce-product-gallery__image'));
      if (!items.length) return;
      var list = items.map(function (it) {
        var a = it.querySelector('a'), img = it.querySelector('img');
        return { src: (a && a.getAttribute('href')) || img.src, cap: img.getAttribute('alt') || '' };
      }).filter(function (x, i, arr) { return arr.findIndex(function (y) { return y.src === x.src; }) === i; });
      var wrap = document.createElement('div');
      wrap.className = 'ec-gallery' + (list.length > 1 ? ' has-thumbs' : '');
      wrap.innerHTML = '<button class="ec-gallery__main" type="button" aria-label="View larger"><img alt=""><span class="ec-gallery__zoom">⤢</span>' +
        (list.length > 1 ? '<span class="ec-gallery__count"></span>' : '') + '</button>' +
        (list.length > 1 ? '<div class="ec-gallery__thumbs">' + list.map(function (x, i) {
          return '<button type="button" data-i="' + i + '"><img loading="lazy" alt="" src="' + x.src + '"></button>';
        }).join('') + '</div>' : '');
      g.innerHTML = ''; g.appendChild(wrap); g.style.opacity = 1;
      var main = wrap.querySelector('.ec-gallery__main img'), count = wrap.querySelector('.ec-gallery__count'), cur = 0;
      function sel(i) {
        cur = i; main.src = list[i].src; main.alt = list[i].cap;
        if (count) count.textContent = (i + 1) + ' / ' + list.length;
        wrap.querySelectorAll('.ec-gallery__thumbs button').forEach(function (b, j) { b.classList.toggle('is-active', j === i); });
      }
      wrap.querySelectorAll('.ec-gallery__thumbs button').forEach(function (b) { b.onclick = function () { sel(+b.dataset.i); }; });
      wrap.querySelector('.ec-gallery__main').onclick = function () { openLb(list, cur); };
      sel(0);
    });

    /* ---------- courses filter ---------- */
    document.querySelectorAll('[data-ec-courses]').forEach(function (sec) {
      var cards = [].slice.call(sec.querySelectorAll('.ec-card')), chips = [].slice.call(sec.querySelectorAll('[data-filter]'));
      var input = document.querySelector('[data-ec-course-search]'), empty = sec.querySelector('.ec-empty');
      var cat = sec.getAttribute('data-active') || '';
      function apply() {
        var q = input ? input.value.trim().toLowerCase() : '', shown = 0;
        cards.forEach(function (c) {
          var ok = (!cat || c.dataset.cat === cat) && (!q || c.dataset.q.indexOf(q) !== -1);
          c.hidden = !ok; if (ok) shown++;
        });
        chips.forEach(function (b) { b.classList.toggle('is-active', b.dataset.filter === cat); });
        if (empty) empty.hidden = shown > 0;
      }
      chips.forEach(function (b) { b.addEventListener('click', function () { cat = b.dataset.filter; apply(); }); });
      if (input) input.addEventListener('input', apply);
      apply();
    });
  });
})();

/* ---------- home page: reveal, course tabs, review slider; ?q= search on /shop/ ---------- */
(function () {
  function ready(fn) { if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fn); else fn(); }
  ready(function () {
    var els = [].slice.call(document.querySelectorAll('[data-reveal]'));
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (es) {
        es.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); } });
      }, { rootMargin: '0px 0px -8% 0px' });
      els.forEach(function (el) { io.observe(el); });
    } else els.forEach(function (el) { el.classList.add('is-in'); });

    document.querySelectorAll('[data-ech-tabs]').forEach(function (sec) {
      var cards = [].slice.call(sec.querySelectorAll('.ec-card')), tabs = [].slice.call(sec.querySelectorAll('[data-filter]'));
      function apply(cat) {
        cards.forEach(function (c) { c.hidden = cat ? c.dataset.cat !== cat : !c.classList.contains('is-pop'); });
        tabs.forEach(function (t) { t.classList.toggle('is-active', t.dataset.filter === cat); });
      }
      tabs.forEach(function (t) { t.addEventListener('click', function () { apply(t.dataset.filter); }); });
      apply('');
    });

    document.querySelectorAll('[data-ech-slider]').forEach(function (sec) {
      var track = sec.querySelector('.ech-track');
      sec.querySelectorAll('[data-dir]').forEach(function (b) {
        b.addEventListener('click', function () {
          var slide = track.firstElementChild, step = slide ? slide.getBoundingClientRect().width + 20 : 300;
          var atEnd = track.scrollLeft + track.clientWidth >= track.scrollWidth - 4;
          if (+b.dataset.dir > 0 && atEnd) track.scrollTo({ left: 0 }); else track.scrollBy({ left: step * +b.dataset.dir });
        });
      });
    });

    var q = new URLSearchParams(location.search).get('q'), input = document.querySelector('[data-ec-course-search]');
    if (q && input) { input.value = q; input.dispatchEvent(new Event('input')); }
  });
})();

/* ---------- first-visit welcome popup (3D tilt card) ---------- */
(function () {
  var KEY = 'ecWelcomeSeen', DELAY = 3500;
  function seen() { try { return localStorage.getItem(KEY); } catch (e) { return '1'; } }
  function mark() { try { localStorage.setItem(KEY, String(Date.now())); } catch (e) {} }
  function start() {
    var tpl = document.getElementById('ec-welcome-tpl');
    if (!tpl || seen()) return;
    setTimeout(function () {
      if (document.querySelector('.ec-lb:not([hidden])')) return;   // don't interrupt the lightbox
      var box = tpl.content.firstElementChild.cloneNode(true);
      document.body.appendChild(box); mark();
      var card = box.querySelector('.ecw__card'), prevFocus = document.activeElement, raf = 0, t0 = performance.now(), hover = false;
      document.documentElement.style.overflow = 'hidden';
      card.addEventListener('animationend', function () { card.classList.add('is-ready'); }, { once: true });
      function set(rx, ry, mx, my) {
        card.style.setProperty('--rx', rx.toFixed(2) + 'deg'); card.style.setProperty('--ry', ry.toFixed(2) + 'deg');
        card.style.setProperty('--mx', mx + '%'); card.style.setProperty('--my', my + '%');
      }
      // gentle idle sway until the pointer takes over
      var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
      function idle(t) {
        if (!hover && card.classList.contains('is-ready')) {
          var k = (t - t0) / 1000; set(Math.sin(k * 0.9) * 5, Math.cos(k * 0.7) * 7, 50 + Math.cos(k * 0.7) * 30, 20 + Math.sin(k * 0.9) * 20);
        }
        raf = requestAnimationFrame(idle);
      }
      if (!reduce) raf = requestAnimationFrame(idle);
      function move(e) {
        if (reduce) return;
        var r = card.getBoundingClientRect(), p = e.touches ? e.touches[0] : e;
        var x = (p.clientX - r.left) / r.width, y = (p.clientY - r.top) / r.height;
        hover = true; set((0.5 - y) * 16, (x - 0.5) * 20, Math.round(x * 100), Math.round(y * 100));
      }
      card.addEventListener('pointermove', move);
      card.addEventListener('pointerleave', function () { hover = false; });
      function close() {
        if (box.classList.contains('is-closing')) return;
        cancelAnimationFrame(raf); box.classList.add('is-closing');
        document.removeEventListener('keydown', onKey);
        setTimeout(function () { box.remove(); document.documentElement.style.overflow = ''; if (prevFocus && prevFocus.focus) prevFocus.focus(); }, 340);
      }
      function onKey(e) { if (e.key === 'Escape') close(); }
      document.addEventListener('keydown', onKey);
      box.querySelectorAll('[data-ecw-close]').forEach(function (b) { b.addEventListener('click', close); });
      box.querySelectorAll('[data-ecw-done]').forEach(function (a) { a.addEventListener('click', function () { setTimeout(close, 50); }); });
      var wa = box.querySelector('.ecw__wa'); if (wa) wa.focus({ preventScroll: true });
    }, DELAY);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
