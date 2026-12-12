/* Эльпико, макет главной v3. Без библиотек. */
(function () {
  'use strict';
  var root = document.documentElement;
  var calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Заголовки проявляются по буквам, слева направо. Текст для скринридера остаётся целым. */
  function split(el) {
    var label = el.textContent.replace(/\s+/g, ' ').trim();
    var i = 0;
    (function walk(node) {
      Array.prototype.slice.call(node.childNodes).forEach(function (n) {
        if (n.nodeType === 3) {
          var frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(function (part) {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(part.indexOf(' ') > -1 ? ' ' : ' ')); return; }
            var w = document.createElement('span'); w.className = 'w';
            Array.prototype.forEach.call(part, function (c) {
              var s = document.createElement('span'); s.className = 'ch'; s.style.setProperty('--i', i++); s.textContent = c; w.appendChild(s);
            });
            frag.appendChild(w);
          });
          n.parentNode.replaceChild(frag, n);
        } else if (n.nodeType === 1) { walk(n); }
      });
    })(el);
    var inner = document.createElement('span');
    inner.setAttribute('aria-hidden', 'true');
    while (el.firstChild) inner.appendChild(el.firstChild);
    el.appendChild(inner);
    el.setAttribute('aria-label', label);
    el.classList.add('is-split');
  }

  var seen = Array.prototype.slice.call(document.querySelectorAll('.rv, [data-split], .hero'));
  if (calm || !('IntersectionObserver' in window)) {
    seen.forEach(function (el) { el.classList.add('in'); });
  } else {
    document.querySelectorAll('[data-split]').forEach(split);
    var io = new IntersectionObserver(function (items) {
      items.forEach(function (it) {
        if (!it.isIntersecting) return;
        it.target.classList.add('in');
        io.unobserve(it.target);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
    seen.forEach(function (el) { io.observe(el); });
  }

  /* Прайс: строка переключает фотографию и подпись справа. */
  document.querySelectorAll('[data-switch]').forEach(function (list) {
    var stage = document.querySelector('[data-stage="' + list.getAttribute('data-switch') + '"]');
    if (!stage) return;
    var rows = Array.prototype.slice.call(list.querySelectorAll('button.row'));
    var imgs = stage.querySelectorAll('.menu-ph img');
    var caps = stage.querySelectorAll('figcaption span');
    function show(k) {
      rows.forEach(function (r, j) { r.classList.toggle('is-on', j === k); r.setAttribute('aria-pressed', j === k ? 'true' : 'false'); });
      Array.prototype.forEach.call(imgs, function (im, j) { im.classList.toggle('is-on', j === k); });
      Array.prototype.forEach.call(caps, function (c, j) { c.classList.toggle('is-on', j === k); });
    }
    rows.forEach(function (r, k) {
      r.addEventListener('click', function () { show(k); });
      r.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') show(k); });
      r.addEventListener('focus', function () { show(k); });
    });
  });

  /* Меню на телефоне закрывается после перехода и по Escape. */
  var menu = document.querySelector('.menu');
  if (menu) {
    menu.addEventListener('click', function (e) { if (e.target.closest('a')) menu.removeAttribute('open'); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && menu.open) { menu.removeAttribute('open'); menu.querySelector('summary').focus(); } });
  }

  /* Форма макета: проверка и сообщение об успехе, без отправки. */
  var form = document.querySelector('.form');
  if (form) {
    var fileInput = form.querySelector('input[type="file"]');
    var fileText = form.querySelector('.file span');
    var fileDefault = fileText ? fileText.textContent : '';
    if (fileInput) fileInput.addEventListener('change', function () { fileText.textContent = fileInput.files.length ? fileInput.files[0].name : fileDefault; });
    function mark(input, bad, text) {
      var err = document.getElementById(input.getAttribute('aria-describedby'));
      input.setAttribute('aria-invalid', bad ? 'true' : 'false');
      if (err) { if (text) err.textContent = text; err.hidden = !bad; }
      return bad;
    }
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var name = form.elements.name, tel = form.elements.tel, ok = form.elements.ok;
      var digits = tel.value.replace(/\D/g, '');
      var bad = [
        mark(name, !name.value.trim()),
        mark(tel, digits.length !== 11, digits.length ? 'Проверьте номер: в нём должно быть 11 цифр' : 'Оставьте телефон: без него мы не сможем перезвонить'),
        mark(ok, !ok.checked)
      ];
      var first = [name, tel, ok][bad.indexOf(true)];
      if (first) { first.focus(); return; }
      Array.prototype.forEach.call(form.querySelectorAll('.f'), function (f) { f.hidden = true; });
      var done = form.querySelector('.done'); done.hidden = false;
    });
  }
})();
