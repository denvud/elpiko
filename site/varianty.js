/* Примерка вариантов сайта «Эльпико»: заголовочный шрифт и пункты меню.
   Выбор хранится в localStorage этого браузера (ключ elpikoVar) и никому больше не виден.
   На странице varianty.html скрипт ещё и оживляет варианты блока «Что мы делаем». */
(function () {
  if (window.__elv) return;
  window.__elv = 1;
  var KEY = 'elpikoVar', d = document, R = d.documentElement;
  var HF = { oranienbaum: 'Oranienbaum', forum: 'Forum', oldstandard: 'Old Standard TT', prata: 'Prata', notodisplay: 'Noto Serif Display', playfair: 'Playfair Display', cormorant: 'Cormorant Garamond' };
  var MV = { m0: 'как сейчас', m1: 'как в логотипе', m2: 'точки', m3: 'линия', m4: 'шильдик', m5: 'строчные антиквой' };
  var calm = window.matchMedia('(prefers-reduced-motion:reduce)');
  function qa(s, r) { return Array.prototype.slice.call((r || d).querySelectorAll(s)); }

  function get() {
    var v = {};
    try { v = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { v = {}; }
    return {
      hf: HF.hasOwnProperty(v.hf) && v.hf !== 'oranienbaum' ? v.hf : '',
      mv: MV.hasOwnProperty(v.mv) && v.mv !== 'm0' ? v.mv : ''
    };
  }
  function put(v) {
    try {
      if (v.hf || v.mv) localStorage.setItem(KEY, JSON.stringify(v));
      else localStorage.removeItem(KEY);
    } catch (e) {}
  }
  function css(href) {
    if (d.querySelector('link[href="' + href + '"]')) return;
    var l = d.createElement('link');
    l.rel = 'stylesheet';
    l.href = href;
    d.head.appendChild(l);
  }

  function apply() {
    var v = get();
    if (v.hf || v.mv) { css('fonts/var/var.css'); css('varianty.css'); }
    if (v.hf) R.setAttribute('data-hf', v.hf); else R.removeAttribute('data-hf');
    var top = d.querySelector('header.top');
    if (top) { if (v.mv) top.setAttribute('data-mv', v.mv); else top.removeAttribute('data-mv'); }
    if (d.body) { ui(v); fit(); }
  }

  /* Кандидаты шире нынешнего шрифта. Если строка заголовка перестала помещаться (первый экран на телефоне,
     длинное название проекта), уменьшаем кегль этого заголовка ровно настолько, чтобы она встала. */
  function fit() {
    var hs = qa('h1,h2'), vw = R.clientWidth;
    hs.forEach(function (h) { if (h.__elv) { h.style.fontSize = ''; h.__elv = 0; } });
    if (!R.hasAttribute('data-hf')) return;
    hs.forEach(function (h) {
      if (!h.offsetParent) return;
      var k = h.clientWidth / h.scrollWidth, rg = d.createRange(), l = 1e9, r = 0;
      rg.selectNodeContents(h);
      Array.prototype.forEach.call(rg.getClientRects(), function (x) { if (x.width) { l = Math.min(l, x.left); r = Math.max(r, x.right); } });
      if (r > vw && l >= 0 && l < vw) k = Math.min(k, (vw - l - Math.min(l, 16)) / (r - l));
      if (k < 0.995) { h.style.fontSize = Math.floor(parseFloat(getComputedStyle(h).fontSize) * k * 98) / 100 + 'px'; h.__elv = 1; }
    });
  }

  function reset() { put({}); apply(); }

  /* состояние кнопок на странице вариантов или плашка в углу на остальных */
  function ui(v) {
    var page = d.querySelector('[data-vpage]'), old = d.querySelector('.elv');
    if (page) {
      qa('[data-vt]').forEach(function (s) {
        var k = s.getAttribute('data-vt');
        s.textContent = k === 'hf' ? (v.hf ? HF[v.hf] : 'как сейчас') : (v.mv ? MV[v.mv] : 'как сейчас');
      });
      qa('[data-vset]').forEach(function (b) {
        var p = b.getAttribute('data-vset').split(':'), on = v[p[0]] === p[1];
        b.setAttribute('aria-pressed', on ? 'true' : 'false');
        b.textContent = on ? 'Примеряется. Убрать' : 'Примерить на всём сайте';
      });
      qa('[data-vreset]').forEach(function (b) { b.hidden = !(v.hf || v.mv); });
      return;
    }
    if (old) old.remove();
    if (!(v.hf || v.mv)) return;
    var box = d.createElement('aside'), t = d.createElement('span'), x = d.createElement('button'), a = d.createElement('a');
    box.className = 'elv';
    box.setAttribute('aria-label', 'Примерка вариантов');
    t.append('Примерка: ');
    if (v.hf) { t.append('шрифт '); var b1 = d.createElement('b'); b1.textContent = HF[v.hf]; t.append(b1); }
    if (v.hf && v.mv) t.append(' + ');
    if (v.mv) { t.append('меню '); var b2 = d.createElement('b'); b2.textContent = '«' + MV[v.mv] + '»'; t.append(b2); }
    x.type = 'button';
    x.textContent = 'Сбросить';
    x.addEventListener('click', reset);
    a.href = 'varianty.html';
    a.textContent = 'К вариантам';
    box.append(t, x, a);
    d.body.appendChild(box);
  }

  /* --- страница вариантов --- */
  function page() {
    d.addEventListener('click', function (e) {
      var b = e.target.closest('[data-vset],[data-vreset]');
      if (b) {
        if (b.hasAttribute('data-vreset')) return reset();
        var p = b.getAttribute('data-vset').split(':'), v = get();
        v[p[0]] = v[p[0]] === p[1] ? '' : p[1];
        put(v);
        apply();
        return;
      }
      /* шапки в показе: настоящая разметка, но переходить по ним не нужно */
      if (e.target.closest('.v-hd a')) e.preventDefault();
    });

    /* «Сцена» и «Список»: строка списка выбирает картинку */
    qa('[data-vs]').forEach(function (box) {
      var items = qa('[data-vi]', box), groups = [], strip = box.querySelector('[data-vst]'), lock = 0, touch = 0, was = true;
      qa('[data-vp]', box).forEach(function (p) {
        var g = groups.filter(function (x) { return x.el === p.parentNode; })[0];
        if (!g) groups.push(g = { el: p.parentNode, list: [] });
        g.list.push(p);
      });
      function isStrip() { return strip && strip.scrollWidth > strip.clientWidth + 4; }
      function set(i, scroll) {
        items.forEach(function (x, j) { x.classList.toggle('on', i === j); });
        groups.forEach(function (g) { g.list.forEach(function (x, j) { x.classList.toggle('on', i === j); }); });
        if (scroll && isStrip()) {
          var f = groups[0].list[i];
          lock = Date.now() + 700;
          strip.scrollTo({ left: f.offsetLeft - (strip.clientWidth - f.offsetWidth) / 2, behavior: calm.matches ? 'auto' : 'smooth' });
        }
      }
      items.forEach(function (a, i) {
        a.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') set(i); });
        a.addEventListener('focus', function () { set(i, true); });
        a.addEventListener('pointerdown', function (e) { touch = e.pointerType === 'touch' ? Date.now() : 0; was = a.classList.contains('on'); });
        /* на широком сенсорном экране первое касание показывает картинку, второе открывает раздел */
        a.addEventListener('click', function (e) {
          var wide = strip ? !isStrip() : window.matchMedia('(min-width:1000px)').matches;
          if (wide && Date.now() - touch < 900 && !was) { e.preventDefault(); set(i); }
        });
      });
      if (strip && 'IntersectionObserver' in window) {
        var io = new IntersectionObserver(function (es) {
          if (!isStrip() || Date.now() < lock) return;
          es.forEach(function (en) { if (en.isIntersecting) set(groups[0].list.indexOf(en.target)); });
        }, { root: strip, threshold: 0.6 });
        groups[0].list.forEach(function (f) { io.observe(f); });
      }
    });

    /* «Створки»: раскрывается выбранная */
    qa('[data-va]').forEach(function (ul) {
      var li = qa('li', ul), t = 0;
      function open(i) {
        li.forEach(function (x, j) {
          x.classList.toggle('on', i === j);
          x.querySelector('button').setAttribute('aria-expanded', i === j ? 'true' : 'false');
        });
      }
      li.forEach(function (x, i) {
        x.querySelector('button').addEventListener('click', function () { open(i); });
        x.addEventListener('pointerenter', function (e) {
          if (e.pointerType !== 'mouse') return;
          clearTimeout(t);
          t = setTimeout(function () { open(i); }, 90);
        });
        x.addEventListener('pointerleave', function () { clearTimeout(t); });
      });
    });
  }

  function ready() {
    apply();
    if (d.querySelector('[data-vpage]')) page();
  }
  if (d.readyState === 'loading') { apply(); d.addEventListener('DOMContentLoaded', ready); } else ready();
  window.addEventListener('storage', function (e) { if (e.key === KEY || e.key === null) apply(); });
  window.addEventListener('pageshow', function (e) { if (e.persisted) apply(); });
  var rt = 0;
  window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(fit, 150); });
  if (d.fonts && d.fonts.addEventListener) d.fonts.addEventListener('loadingdone', fit);
})();
