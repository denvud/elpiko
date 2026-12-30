/* Примерка вариантов сайта «Эльпико»: заголовочный шрифт.
   Выбор хранится в localStorage этого браузера (ключ elpikoVar) и никому больше не виден. */
(function () {
  if (window.__elv) return;
  window.__elv = 1;
  var KEY = 'elpikoVar', d = document, R = d.documentElement;
  var HF = { oranienbaum: 'Oranienbaum', forum: 'Forum', oldstandard: 'Old Standard TT', prata: 'Prata', notodisplay: 'Noto Serif Display', playfair: 'Playfair Display', cormorant: 'Cormorant Garamond' };
  function qa(s, r) { return Array.prototype.slice.call((r || d).querySelectorAll(s)); }

  function get() {
    var v = {};
    try { v = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { v = {}; }
    return { hf: HF.hasOwnProperty(v.hf) && v.hf !== 'oranienbaum' ? v.hf : '' };
  }
  function put(v) {
    try {
      if (v.hf) localStorage.setItem(KEY, JSON.stringify(v));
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
    if (v.hf) { css('fonts/var/var.css'); css('varianty.css'); }
    if (v.hf) R.setAttribute('data-hf', v.hf); else R.removeAttribute('data-hf');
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
        s.textContent = v.hf ? HF[v.hf] : 'как сейчас';
      });
      qa('[data-vset]').forEach(function (b) {
        var p = b.getAttribute('data-vset').split(':'), on = v[p[0]] === p[1];
        b.setAttribute('aria-pressed', on ? 'true' : 'false');
        b.textContent = on ? 'Примеряется. Убрать' : 'Примерить на всём сайте';
      });
      qa('[data-vreset]').forEach(function (b) { b.hidden = !v.hf; });
      return;
    }
    if (old) old.remove();
    if (!v.hf) return;
    var box = d.createElement('aside'), t = d.createElement('span'), x = d.createElement('button'), a = d.createElement('a');
    box.className = 'elv';
    box.setAttribute('aria-label', 'Примерка вариантов');
    t.append('Примерка: ');
    t.append('шрифт '); var b1 = d.createElement('b'); b1.textContent = HF[v.hf]; t.append(b1);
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
