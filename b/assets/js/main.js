/* ===== MIRA v3 — поведение ===== */

(function () {
  "use strict";

  /* ---------- Реестр: сборка заявки ---------- */
  var rows = document.querySelectorAll('#regRows input[type="checkbox"]');
  var counter = document.getElementById('regCount');
  var chosen = document.getElementById('chosen');
  var chosenList = document.getElementById('chosenList');
  var chosenClear = document.getElementById('chosenClear');
  var note = document.getElementById('note');

  function picked() {
    var out = [];
    rows.forEach(function (r) { if (r.checked) out.push(r.value); });
    return out;
  }

  function render() {
    var list = picked();
    var n = list.length;
    if (counter) counter.textContent = String(n);

    if (chosen && chosenList) {
      if (n) {
        chosen.hidden = false;
        chosenList.textContent = list.join(', ');
      } else {
        chosen.hidden = true;
        chosenList.textContent = '';
      }
    }
  }

  rows.forEach(function (r) { r.addEventListener('change', render); });

  if (chosenClear) {
    chosenClear.addEventListener('click', function () {
      rows.forEach(function (r) { r.checked = false; });
      render();
    });
  }

  /* Действие в реестре сразу открывает форму, если позиции отмечены */
  var regGo = document.getElementById('regGo');
  if (regGo) {
    regGo.addEventListener('click', function () {
      if (!picked().length) return;
      window.setTimeout(function () {
        if (note && !note.value.trim()) {
          note.placeholder = 'Позиции из реестра: ' + picked().join(', ');
        }
      }, 120);
    });
  }

  /* ---------- Форма: проверка полей без отправки ---------- */
  var form = document.getElementById('reqForm');
  var ok = document.getElementById('ok');

  var rules = {
    org: function (v) { return v.trim().length >= 2; },
    tel: function (v) { return v.replace(/\D/g, '').length >= 10; },
    mail: function (v) { return /^[^\s@]+@[^\s@]+\.[a-zа-я]{2,}$/i.test(v.trim()); }
  };

  var messages = {
    org: 'Укажите организацию',
    tel: 'Нужен телефон не короче 10 цифр',
    mail: 'Проверьте адрес почты'
  };

  function fieldWrap(input) {
    return input.closest('.field');
  }

  function setError(input, text) {
    var wrap = fieldWrap(input);
    var msg = wrap ? wrap.querySelector('.field__msg') : null;
    if (!wrap) return;
    if (text) {
      wrap.classList.add('is-err');
      input.setAttribute('aria-invalid', 'true');
      if (msg) msg.textContent = text;
    } else {
      wrap.classList.remove('is-err');
      input.removeAttribute('aria-invalid');
      if (msg) msg.textContent = '';
    }
  }

  function validate(input) {
    var rule = rules[input.id];
    if (!rule) return true;
    var fine = rule(input.value);
    setError(input, fine ? '' : messages[input.id]);
    return fine;
  }

  if (form) {
    form.querySelectorAll('input, textarea').forEach(function (el) {
      el.addEventListener('blur', function () {
        if (rules[el.id]) validate(el);
      });
      el.addEventListener('input', function () {
        if (fieldWrap(el) && fieldWrap(el).classList.contains('is-err')) {
          if (rules[el.id]) validate(el);
        }
        if (ok) ok.classList.remove('is-on');
      });
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var allGood = true;
      form.querySelectorAll('input, textarea').forEach(function (el) {
        if (rules[el.id] && !validate(el)) allGood = false;
      });

      if (!allGood) {
        var bad = form.querySelector('.is-err input, .is-err textarea');
        if (bad) bad.focus();
        if (ok) ok.classList.remove('is-on');
        return;
      }

      if (ok) {
        ok.classList.add('is-on');
        ok.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      }
    });
  }

  /* ---------- Появление секций ---------- */
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var targets = document.querySelectorAll('.reveal');

  if (!reduced && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          e.target.classList.add('is-in');
          io.unobserve(e.target);
        }
      });
    }, { rootMargin: '0px 0px -12% 0px', threshold: 0.05 });

    targets.forEach(function (el) { io.observe(el); });
  } else {
    targets.forEach(function (el) { el.classList.add('is-in'); });
  }

  /* ---------- Битая картинка -> заглушка ---------- */
  document.querySelectorAll('img').forEach(function (img) {
    img.addEventListener('error', function () {
      img.hidden = true;
      var ph = img.nextElementSibling;
      if (ph && ph.classList.contains('noimg')) ph.hidden = false;
    });
    if (img.complete && img.naturalWidth === 0) {
      img.hidden = true;
      var ph = img.nextElementSibling;
      if (ph && ph.classList.contains('noimg')) ph.hidden = false;
    }
  });

  render();
})();
