(function () {
  "use strict";

  var doc = document;
  var hdr = doc.getElementById("hdr");

  function syncHeader() {
    if (hdr) hdr.classList.toggle("is-solid", window.scrollY > 24);
  }
  syncHeader();
  window.addEventListener("scroll", syncHeader, { passive: true });

  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)");

  var revealTargets = doc.querySelectorAll(".scene__fig, .scene__steps, .file");

  if (!reduced.matches && "IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          e.target.classList.add("in");
          io.unobserve(e.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -8% 0px" });

    revealTargets.forEach(function (el) {
      el.classList.add("rv");
      io.observe(el);
    });
  }

  var indexLinks = Array.prototype.slice.call(doc.querySelectorAll(".cat__i"));
  var groups = indexLinks
    .map(function (a) { return doc.getElementById(a.getAttribute("data-i")); })
    .filter(Boolean);

  function setActive(id) {
    indexLinks.forEach(function (a) {
      a.classList.toggle("is-active", a.getAttribute("data-i") === id);
    });
  }

  if (groups.length && "IntersectionObserver" in window) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) setActive(e.target.id);
      });
    }, { rootMargin: "-42% 0px -52% 0px", threshold: 0 });
    groups.forEach(function (g) { spy.observe(g); });
  }

  indexLinks.forEach(function (a) {
    a.addEventListener("click", function () { setActive(a.getAttribute("data-i")); });
  });

  var scene = doc.querySelector("[data-scene]");
  if (scene) {
    var steps = Array.prototype.slice.call(scene.querySelectorAll(".sstep"));
    var route = scene.querySelector(".rp");
    var CUT = [0.04, 0.36, 0.66];

    var paint = function () {
      var rect = scene.getBoundingClientRect();
      var travel = rect.height - window.innerHeight;
      var p = travel > 0 ? -rect.top / travel : 1;
      p = Math.min(1, Math.max(0, p));

      steps.forEach(function (s, i) {
        s.classList.toggle("is-on", p >= CUT[i]);
      });

      if (route) {
        var q = Math.min(1, Math.max(0, (p - CUT[0]) / 0.9));
        route.style.strokeDashoffset = String(440 * (1 - q));
      }
    };

    if (reduced.matches) {
      steps.forEach(function (s) { s.classList.add("is-on"); });
      if (route) route.style.strokeDashoffset = "0";
    } else {
      var queued = false;
      var onScroll = function () {
        if (queued) return;
        queued = true;
        window.requestAnimationFrame(function () {
          queued = false;
          paint();
        });
      };
      paint();
      window.addEventListener("scroll", onScroll, { passive: true });
      window.addEventListener("resize", onScroll, { passive: true });
    }
  }

  var form = doc.getElementById("lead");
  if (!form) return;

  var fields = {
    name: { el: doc.getElementById("f-name"), err: doc.getElementById("e-name") },
    phone: { el: doc.getElementById("f-phone"), err: doc.getElementById("e-phone") },
    email: { el: doc.getElementById("f-email"), err: doc.getElementById("e-email") },
    consent: { el: doc.getElementById("f-consent"), err: doc.getElementById("e-consent") }
  };
  var ok = doc.getElementById("form-ok");
  var submit = form.querySelector('button[type="submit"]');

  function mark(field, bad) {
    field.el.setAttribute("aria-invalid", bad ? "true" : "false");
    field.err.hidden = !bad;
  }

  function validName(v) { return v.trim().length >= 2; }
  function validPhone(v) { var d = v.replace(/\D/g, ""); return d.length >= 10 && d.length <= 11; }
  function validEmail(v) { return /^[^\s@]+@[^\s@]+\.[a-zA-Zа-яА-Я]{2,}$/.test(v.trim()); }

  var checks = {
    name: function () { return validName(fields.name.el.value); },
    phone: function () { return validPhone(fields.phone.el.value); },
    email: function () { return validEmail(fields.email.el.value); },
    consent: function () { return fields.consent.el.checked; }
  };

  Object.keys(fields).forEach(function (k) {
    var f = fields[k];
    var ev = k === "consent" ? "change" : "input";
    f.el.addEventListener(ev, function () {
      if (f.el.getAttribute("aria-invalid") === "true" && checks[k]()) mark(f, false);
    });
    f.el.addEventListener("blur", function () {
      if (k === "consent") return;
      if (f.el.value.trim() === "" && f.el.getAttribute("aria-invalid") !== "true") return;
      mark(f, !checks[k]());
    });
  });

  form.addEventListener("submit", function (ev) {
    ev.preventDefault();
    var firstBad = null;
    Object.keys(fields).forEach(function (k) {
      var good = checks[k]();
      mark(fields[k], !good);
      if (!good && !firstBad) firstBad = fields[k].el;
    });

    if (firstBad) {
      firstBad.focus();
      ok.hidden = true;
      return;
    }

    if (typeof form.reportValidity === "function") form.reportValidity();

    var company = doc.getElementById("f-company").value.trim();
    var out = doc.getElementById("form-out");
    var rows = [
      "Имя: " + fields.name.el.value.trim(),
      "Компания: " + (company || "—"),
      "Телефон: " + fields.phone.el.value.trim(),
      "E-mail: " + fields.email.el.value.trim()
    ];
    out.textContent = rows.join(" · ");
    ok.hidden = false;
    ok.focus();
  });
})();
