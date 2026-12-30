// Переход из карточки в проект и обратно. Стоит в <head>, чтобы успеть к первому кадру новой страницы.
//
// Как устроено: на время перехода браузер держит снимок старой страницы и живую новую. Фотография вынута из обеих
// отдельным слоем и ведётся вручную: рамка едет от карточки к первому экрану, а картинка внутри неё в каждый момент
// лежит ровно так, как лежала бы одна и та же фотография. Поэтому двух картинок не видно, есть одна, которая растёт.
// Двигаются только трансформация и прозрачность: их считает видеокарта, загрузка страницы движению не мешает.
//
// Где браузер так не умеет или в системе включено «уменьшить движение», страница просто открывается.
(function () {
  var D = document, R = D.documentElement, KEY = 'elpikoPerehod';
  var q = function (s, r) { return (r || D).querySelector(s); };
  var qa = function (s, r) { return [].slice.call((r || D).querySelectorAll(s)); };

  // Обещание «переход закончен»: до него script.js не запускает карту, чтобы не мешать движению
  var ready; self.PEREHOD = new Promise(function (r) { ready = r; });
  if (matchMedia('(prefers-reduced-motion:reduce)').matches || !('onpagereveal' in self)) { ready(); warm(); return; }
  setTimeout(ready, 5000);

  /* ---------- что откуда едет ---------- */
  var last = null; // последняя нажатая ссылка: на странице может быть две карточки одного проекта
  addEventListener('click', function (e) { last = e.target.closest ? e.target.closest('a[href]') : null; }, true);

  var bare = function (u) { return u.split(/[?#]/)[0]; };
  var box = function (e) { var r = e.getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height }; };
  // какая доля блока видна на экране
  function seen(b) {
    var w = Math.min(b.x + b.w, innerWidth) - Math.max(b.x, 0), h = Math.min(b.y + b.h, innerHeight) - Math.max(b.y, 0);
    return w > 0 && h > 0 && b.w > 40 ? w * h / Math.min(b.w * b.h, innerWidth * innerHeight) : 0;
  }
  // снимок карточки, которая ведёт на этот адрес
  function card(url, min) {
    url = bare(url);
    var A = qa('a[href]').filter(function (a) { return bare(a.href) === url; }), near = last && A.indexOf(last) >= 0 && last.closest('li,.kpc');
    var L = A.filter(function (a) { return q('img', a) && !a.matches('.kpi:not(.on)'); }); // в карточке на карте берём открытый снимок
    L.sort(function (a, b) { return (near && near.contains(b) ? 1 : 0) - (near && near.contains(a) ? 1 : 0); });
    for (var i = 0; i < L.length; i++) { var im = q('img', L[i]); if (seen(box(im)) >= min) return im; }
    return null;
  }
  // всё, что нужно знать о снимке: где он, чем обрезан, какая часть фотографии видна
  function info(im) {
    var f = im.closest('.ph,.kpi') || im, c = getComputedStyle(im), p = c.objectPosition.split(' ');
    var part = function (v) { return /%$/.test(v || '') ? parseFloat(v) / 100 : .5; };
    return {
      i: box(im), c: box(f), r: f === im ? 0 : parseFloat(getComputedStyle(f).borderTopLeftRadius) || 0,
      n: [+im.getAttribute('width') || im.naturalWidth, +im.getAttribute('height') || im.naturalHeight], p: [part(p[0]), part(p[1])],
      f: (im.getAttribute('src') || '').replace(/^.*\/|(-s)?\.webp.*$/g, ''), u: im.currentSrc || im.src
    };
  }

  /* ---------- имена слоёв ---------- */
  // Затемнение, крошки, заголовок и карточка проекта лежат поверх фотографии, поэтому у каждого свой слой
  var LAYERS = [['.p2s', 'pjz'], ['.p2h .cr', 'pjk'], ['.p2x', 'pjt'], ['.p2c', 'pjc']], named = [];
  function name(e, v) { if (e) { e.style.viewTransitionName = v; named.push(e); } }
  function clear() { named.forEach(function (e) { e.style.viewTransitionName = ''; }); named = []; }
  function names(im) { name(im, 'pjh'); if (im.closest('.p2h')) LAYERS.forEach(function (l) { name(q(l[0]), l[1]); }); }

  addEventListener('pageswap', function (e) {
    clear();
    try { sessionStorage.removeItem(KEY); sessionStorage.setItem(KEY + 'Fon', q('.top.tp') ? '' : 1); } catch (x) {}
    if (!e.viewTransition || !e.activation) return;
    var to = e.activation.entry.url, im = /\/obekt-/.test(to) ? card(to, .12) : null, hero = q('.p2h>img');
    if (!im && hero && !/\/obekt-/.test(to) && seen(box(hero)) > .3) im = hero;
    if (!im) return;
    var d = info(im), sc = q('.sc', im.parentNode);
    d.to = bare(to); d.from = bare(location.href); d.t = Date.now(); d.hero = im === hero;
    names(im);
    // под курсором карточка показывает второй снимок: он растает уже в движении
    if (sc && sc !== im && +getComputedStyle(sc).opacity > .05) { name(sc, 'pjs'); d.s = 1; }
    try { sessionStorage.setItem(KEY, JSON.stringify(d)); } catch (x) {}
  });

  addEventListener('pageshow', function (e) { if (e.persisted) clear(); });

  addEventListener('pagereveal', function (e) {
    clear();
    var vt = e.viewTransition, a, d = null;
    if (!vt) return ready();
    vt.finished.then(ready, ready);
    // шапка: её фон появляется плавно, только если до этого она лежала на фотографии. В остальных случаях она просто стоит
    try { if (!sessionStorage.getItem(KEY + 'Fon') && q('.top:not(.tp)')) { R.classList.add('ht'); a = function () { R.classList.remove('ht'); }; vt.finished.then(a, a); } } catch (x) {}
    try { d = JSON.parse(sessionStorage.getItem(KEY)); sessionStorage.removeItem(KEY); } catch (x) {}
    if (!d || d.to !== bare(location.href) || Date.now() - d.t > 15000) return;
    var hero = q('.p2h>img'), im = d.hero ? card(d.from, .3) : hero;
    if (!im || (im === hero && seen(box(hero)) < .5)) return;
    names(im);
    var go = im === hero, cls = go ? 'vp' : 'vp vb', undo = [];
    cls.split(' ').forEach(function (c) { R.classList.add(c); });
    var to = info(im), same = to.f === d.f;
    // пока большая фотография грузится и готовится к показу, под ней лежит уже знакомая маленькая
    var sharp = im.decode ? im.decode().catch(function () {}) : Promise.resolve();
    if (go && same) {
      im.style.background = 'url("' + d.u + '") ' + to.p[0] * 100 + '% ' + to.p[1] * 100 + '%/cover no-repeat';
      sharp.then(function () { if (im.complete && im.naturalWidth) im.style.background = ''; else im.addEventListener('load', function () { im.style.background = ''; }, { once: true }); });
    }
    vt.ready.then(function () {
      try {
        var A = play(d, to, go, same, sharp); if (go) A = A.concat(title());
        undo.push(function () { A.forEach(function (x) { x.cancel(); }); });
        // движение начинается, когда фотография готова, но не позже чем через 0,14 с: до этого на экране стоит прежняя страница
        A.forEach(function (x) { x.pause(); });
        var began = false, begin = function () { if (began) return; began = true; A.forEach(function (x) { if (!x.wait) x.play(); }); };
        sharp.then(begin); setTimeout(begin, 140);
        if (!go) setTimeout(ready, 420); // на обратном пути карта под карточками рисуется, пока фотография уже садится на место
      } catch (x) { R.classList.remove('vp', 'vb'); }
    }, function () {});
    // человек начал листать или нажал клавишу: сразу показываем готовую страницу
    var t0 = performance.now(), way = 0;
    var stop = function (ev) {
      if (ev.type === 'wheel') { way += Math.abs(ev.deltaY); if (performance.now() - t0 < 350 || way < 40) return; }
      vt.skipTransition();
    };
    ['wheel', 'touchmove', 'keydown'].forEach(function (n) { addEventListener(n, stop, { passive: true }); });
    var end = function () {
      ['wheel', 'touchmove', 'keydown'].forEach(function (n) { removeEventListener(n, stop); });
      clear(); R.classList.remove('vp', 'vb'); R.style.removeProperty('--po');
      undo.forEach(function (f) { f(); }); dispatchEvent(new Event('perehodKonec'));
    };
    vt.finished.then(end, end);
  });

  /* ---------- движение ---------- */
  var mix = function (a, b, p) { return a + (b - a) * p; };
  // пружина без отскока: мягко трогается, быстро набирает ход и долго, плавно садится на место
  function spring(w) { var f = function (t) { return 1 - (1 + w * t) * Math.exp(-w * t); }, e = f(1); return function (t) { return f(t) / e; }; }
  // где лежала бы вся фотография целиком, если её кадр обрезан рамкой
  function photo(o) { var s = Math.max(o.i.w / o.n[0], o.i.h / o.n[1]), w = o.n[0] * s, h = o.n[1] * s; return { x: o.i.x + (o.i.w - w) * o.p[0], y: o.i.y + (o.i.h - h) * o.p[1], w: w, h: h }; }

  function play(a, b, go, same, sharp) {
    var P = '::view-transition-', all = [];
    var run = function (part, frames, time, delay, ease) {
      var x = R.animate(frames, { pseudoElement: P + part, duration: time, delay: delay || 0, easing: ease || 'linear', fill: 'both' });
      all.push(x); return x;
    };
    // Координаты слоёв отсчитываются от верха окна вместе с адресной строкой телефона, координаты страницы без неё.
    // Разницу берём из движения, которое браузер подготовил сам, потом его отменяем
    var own = D.getAnimations().filter(function (x) { return x.effect && /\((pjh|pjs)\)/.test(x.effect.pseudoElement || ''); });
    var k0 = null; own.forEach(function (x) { if (/group\(pjh\)/.test(x.effect.pseudoElement)) k0 = x.effect.getKeyframes()[0]; });
    if (k0 && /^matrix\(/.test(k0.transform) && parseFloat(k0.width)) {
      var m = new DOMMatrix(k0.transform), w = parseFloat(k0.width), h = parseFloat(k0.height);
      shift(a, m.e + (w - w * m.a) / 2 * (origin0() ? 0 : 1) - a.i.x, m.f + (h - h * m.d) / 2 * (origin0() ? 0 : 1) - a.i.y);
    }
    own.forEach(function (x) { x.cancel(); });
    var g = getComputedStyle(R, P + 'group(pjh)'), W = parseFloat(g.width) || b.i.w, H = parseFloat(g.height) || b.i.h;
    if (/^matrix\(/.test(g.transform)) { var z = new DOMMatrix(g.transform); shift(b, z.e - b.i.x, z.f - b.i.y); }

    var small = go ? a : b;
    R.style.setProperty('--po', small.c.x + small.c.w / 2 + 'px ' + (small.c.y + small.c.h / 2) + 'px');

    var T = go ? 1150 : 860, N = 72, p = spring(go ? 8.4 : 7.6), Fa = photo(a), Fb = photo(b), G = [], O = [], M = [], S = [], Q = [], Z = [];
    var ps = getComputedStyle(R, P + 'group(pjs)'), sw = a.s && parseFloat(ps.width), sh = a.s && parseFloat(ps.height);
    var put = function (L, C) { return { transform: 'translate(' + (L.x - C.x) * W / C.w + 'px,' + (L.y - C.y) * H / C.h + 'px) scale(' + L.w / C.w + ',' + L.h / C.h + ')' }; };
    var lerp = function (u, v, k) { return { x: mix(u.x, v.x, k), y: mix(u.y, v.y, k), w: mix(u.w, v.w, k), h: mix(u.h, v.h, k) }; };
    // Карточка и первый экран показывают разные части снимка. В середине пути рамке может не хватить картинки по углам,
    // поэтому камера наезжает ровно настолько, чтобы один из двух слоёв закрывал рамку целиком
    var i, need = function (o, F0, k) {
      var F = lerp(Fa, Fb, k), C = lerp(a.c, b.c, k), L = part(o, F0, F), x = C.x + C.w / 2, y = C.y + C.h / 2;
      return Math.max(C.w / 2 / Math.max(1, Math.min(x - L.x, L.x + L.w - x)), C.h / 2 / Math.max(1, Math.min(y - L.y, L.y + L.h - y)));
    };
    for (i = 0; i <= N; i++) Z.push(same ? Math.min(1.6, Math.max(1, Math.min(need(a, Fa, p(i / N)), need(b, Fb, p(i / N))))) : 1);
    var at = function (L, j) { return L[Math.max(0, Math.min(N, j))]; };
    var top = Z.map(function (v, j) { for (var m = v, d = -4; d <= 4; d++) m = Math.max(m, at(Z, j + d)); return m; });
    Z = Z.map(function (v, j) { for (var m = 0, d = -4; d <= 4; d++) m += at(top, j + d); m /= 9; return v + (m - v) * Math.min(1, j / 6, (N - j) / 12); });
    for (i = 0; i <= N; i++) {
      var t = i / N, k = p(t), C = lerp(a.c, b.c, k);
      // и ещё чуть-чуть сверх того, с мягким отпусканием: появляется глубина
      var zoom = Z[i] * (1 + (go ? .05 : .02) * 6.75 * t * (1 - t) * (1 - t)), cx = C.x + C.w / 2, cy = C.y + C.h / 2;
      var near = function (F) { return { x: cx + (F.x - cx) * zoom, y: cy + (F.y - cy) * zoom, w: F.w * zoom, h: F.h * zoom }; };
      // верхние углы карточки скруглены, у первого экрана прямые. Рамка растянута, поэтому радиус поправлен на растяжение
      var r = small.r * Math.max(0, 1 - (go ? t : 1 - t) / .45), rx = r * W / C.w + 'px ', ry = r * H / C.h + 'px ';
      Q.push({ borderRadius: rx + rx + '0 0/' + ry + ry + '0 0' });
      G.push({ transform: 'translate(' + C.x + 'px,' + C.y + 'px) scale(' + C.w / W + ',' + C.h / H + ')' });
      if (sw) S.push({ transform: 'translate(' + C.x + 'px,' + C.y + 'px) scale(' + C.w / sw + ',' + C.h / sh + ')' });
      if (same) {
        // одна фотография: обе её части стоят там, где им положено на целом снимке
        var F = near(lerp(Fa, Fb, k));
        O.push(put(part(a, Fa, F), C)); M.push(put(part(b, Fb, F), C));
      } else {
        // разные снимки: каждый закрывает рамку целиком, один проступает сквозь другой
        O.push(put(near(cover(a.i, C)), C)); M.push(put(near(cover(b.i, C)), C));
      }
    }
    run('group(pjh)', G, T); run('old(pjh)', O, T); run('new(pjh)', M, T);
    if (small.r) { run('group(pjh)', Q, T); if (sw) run('group(pjs)', Q, T); }
    if (sw) {
      run('group(pjs)', S, T);
      var W0 = W, H0 = H; W = sw; H = sh;
      run('old(pjs)', G.map(function (x, i) { var C = lerp(a.c, b.c, p(i / N)); return put(cover(a.i, C), C); }), T); W = W0; H = H0;
      run('old(pjs)', [{ opacity: 1 }, { opacity: 0 }], 340, 0, 'ease-out');
    }

    // страница вокруг: взгляд идёт к карточке, остальное уплывает в стороны и гаснет до цвета ореха
    var D0 = [], D1 = []; for (i = 0; i <= 30; i++) { D0.push({ scale: 1 + .2 * p(i / 30) }); D1.push({ scale: 1.14 - .14 * p(i / 30) }); }
    if (go) {
      // тот же снимок сразу лежит сверху: он совпадает с прежним точка в точку. Другой проступает, когда загрузился
      if (!same) { var on = run('new(pjh)', [{ opacity: 0 }, { opacity: 1 }], 460, 40, 'ease-in-out'); on.wait = true; sharp.then(function () { setTimeout(function () { try { on.play(); } catch (x) {} }, 0); }); }
      run('old(root)', D0, T); run('old(root)', [{ opacity: 1 }, { opacity: 0 }], 460, 40, 'cubic-bezier(.4,0,.6,1)');
      run('new(root)', [{ opacity: 0 }, { opacity: 1 }], 520, 460, 'ease-out');
      run('old(top)', [{ opacity: 1 }, { opacity: 0 }], 260, 260, 'ease-in-out'); // фон шапки уходит, когда страница под ней уже тёмная
      run('new(pjz)', [{ opacity: 0 }, { opacity: 1 }], 760, 300, 'ease-in-out');
      run('new(pjk)', [{ opacity: 0 }, { opacity: 1 }], 600, 620, 'ease-out');
      run('new(pjc)', [{ opacity: 0, translate: '0 96px' }, { opacity: 1, offset: .5 }, { opacity: 1, translate: '0 0' }], 900, 480, 'cubic-bezier(.16,1,.3,1)');
    } else {
      run('old(pjh)', [{ opacity: 1 }, { opacity: 0 }], same ? 90 : 420, same ? T - 90 : 120, 'ease-in-out');
      run('old(root)', [{ opacity: 1 }, { opacity: 0 }], 240, 0, 'ease-out');
      run('new(root)', D1, T); run('new(root)', [{ opacity: 0 }, { opacity: 1 }], 520, 90, 'cubic-bezier(.4,0,.6,1)');
      ['pjz', 'pjk', 'pjt'].forEach(function (n) { run('old(' + n + ')', [{ opacity: 1 }, { opacity: 0 }], n === 'pjz' ? 300 : 170, 0, 'ease-out'); });
      run('old(pjc)', [{ opacity: 1, translate: '0 0' }, { opacity: 0, translate: '0 60px' }], 260, 0, 'cubic-bezier(.4,0,1,1)');
    }
    return all;
  }
  // исходная точка трансформации слоя: в новых браузерах может быть и центр, и угол
  function origin0() { return /^0px 0px/.test(getComputedStyle(R, '::view-transition-group(pjh)').transformOrigin); }
  function shift(o, x, y) { if (Math.abs(x) > 400 || Math.abs(y) > 400) return; o.i.x += x; o.c.x += x; o.i.y += y; o.c.y += y; }
  // часть фотографии o внутри кадра F, приведённая к целой фотографии N
  function part(o, F, N) { return { x: N.x + (o.i.x - F.x) / F.w * N.w, y: N.y + (o.i.y - F.y) / F.h * N.h, w: o.i.w / F.w * N.w, h: o.i.h / F.h * N.h }; }
  function cover(s, C) { var k = Math.max(C.w / s.w, C.h / s.h), w = s.w * k, h = s.h * k; return { x: C.x + (C.w - w) / 2, y: C.y + (C.h - h) / 2, w: w, h: h }; }

  // Заголовок поднимается из-за невидимой кромки построчно, адрес и ссылки проявляются следом
  function title() {
    var h = q('.p2x h1'), all = [], up = 'cubic-bezier(.16,1,.3,1)'; if (!h || h.children.length) return all;
    var text = h.textContent, rows = [], y = null;
    h.textContent = '';
    text.split(' ').forEach(function (w, i) { if (i) h.append(' '); var s = D.createElement('span'); s.textContent = w; h.append(s); });
    qa('span', h).forEach(function (s) { var t = s.offsetTop; if (y === null || Math.abs(t - y) > 4) { rows.push([]); y = t; } rows[rows.length - 1].push(s.textContent); });
    h.textContent = '';
    rows.forEach(function (r, i) {
      var o = D.createElement('span'), s = D.createElement('span'); o.className = 'ln'; s.textContent = r.join(' ') + ' '; o.append(s); h.append(o);
      all.push(s.animate([{ transform: 'translateY(155%)' }, { transform: 'none' }], { duration: 920, delay: 400 + [0, 90, 160, 215, 255][Math.min(i, 4)], easing: up, fill: 'backwards' }));
    });
    [['.p2x .fl', 380], ['.p2a', 620 + rows.length * 60]].forEach(function (x) { var e = q(x[0]); e && all.push(e.animate([{ opacity: 0, transform: 'translateY(18px)' }, { opacity: 1, transform: 'none' }], { duration: 700, delay: x[1], easing: up, fill: 'backwards' })); });
    addEventListener('perehodKonec', function () { h.textContent = text; }, { once: true });
    return all;
  }

  /* ---------- заранее ---------- */
  // Chrome и подобные готовят страницу проекта целиком, как только человек навёл курсор или коснулся карточки (правило в <head>).
  // Остальным заранее загружаем саму страницу и её большую фотографию
  warm();
  function warm() {
    if (self.HTMLScriptElement && HTMLScriptElement.supports && HTMLScriptElement.supports('speculationrules')) return;
    var done = {}, f = function (e) {
      var a = e.target.closest && e.target.closest('a[data-foto]'); if (!a || done[a.href]) return; done[a.href] = 1;
      try { fetch(a.href).catch(function () {}); } catch (x) {}
      var i = new Image(); i.sizes = '100vw'; if (a.dataset.set) i.srcset = a.dataset.set; i.src = a.dataset.foto;
    };
    addEventListener('pointerover', f, { passive: true }); addEventListener('touchstart', f, { passive: true });
  }
})();
