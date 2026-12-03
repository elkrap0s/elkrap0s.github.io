/* Портфолио: свет за курсором и живое превью сайтов */
(function () {
  "use strict";
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var finePointer = window.matchMedia && window.matchMedia("(pointer: fine)").matches;

  /* ---------- Свет лампы за курсором (только мышь, без анимаций — не двигается) ---------- */
  var spot = document.querySelector(".spot");
  if (spot && finePointer && !reduce) {
    var x = 0, y = 0, queued = false;
    window.addEventListener("pointermove", function (e) {
      x = e.clientX; y = e.clientY;
      if (queued) return;
      queued = true;
      requestAnimationFrame(function () {
        spot.style.setProperty("--mx", x + "px");
        spot.style.setProperty("--my", y + "px");
        queued = false;
      });
    }, { passive: true });
  }

  /* ---------- Живое превью: iframe в «настоящей» ширине, масштаб под рамку ---------- */
  var WIDTHS = { desktop: 1280, mobile: 390 };

  document.querySelectorAll(".device").forEach(function (dev) {
    var screen = dev.querySelector(".device__screen");
    var frame = dev.querySelector("iframe");
    if (!screen || !frame) return;

    // На телефоне сайт «компьютерной» ширины получается слишком мелким — сразу показываем мобильный вид
    if (window.innerWidth < 700) {
      dev.setAttribute("data-device", "mobile");
      dev.querySelectorAll("[data-view]").forEach(function (b) { b.setAttribute("aria-pressed", String(b.getAttribute("data-view") === "mobile")); });
    }

    function fit() {
      var view = dev.getAttribute("data-device") || "desktop";
      var vw = WIDTHS[view];
      var s = screen.clientWidth / vw;
      screen.style.setProperty("--vw", vw + "px");
      screen.style.setProperty("--s", s.toFixed(4));
    }

    // Загружаем сайт только когда превью рядом с экраном
    function load() {
      if (frame.src) return;
      frame.addEventListener("load", function () { dev.classList.add("is-loaded"); }, { once: true });
      frame.src = frame.getAttribute("data-src");
    }
    if ("IntersectionObserver" in window) {
      var io = new IntersectionObserver(function (es) {
        if (es[0].isIntersecting) { load(); io.disconnect(); }
      }, { rootMargin: "400px" });
      io.observe(dev);
    } else { load(); }

    if ("ResizeObserver" in window) new ResizeObserver(fit).observe(screen);
    window.addEventListener("resize", fit);
    fit();

    dev.querySelectorAll("[data-view]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var view = btn.getAttribute("data-view");
        dev.setAttribute("data-device", view);
        dev.querySelectorAll("[data-view]").forEach(function (b) { b.setAttribute("aria-pressed", String(b === btn)); });
        fit();
        // после смены рамки размер меняется плавно — пересчитываем в конце
        setTimeout(fit, 550);
      });
    });
  });

  /* ---------- Вкладки работ: одно превью, сайт меняется по вкладке ---------- */
  var tabs = Array.prototype.slice.call(document.querySelectorAll(".work-tab"));
  var dev0 = document.querySelector(".case .device");
  if (tabs.length && dev0) {
    var frame0 = dev0.querySelector("iframe"), url0 = dev0.querySelector(".device__url");
    var select = function (tab, focus) {
      tabs.forEach(function (t) {
        var on = t === tab;
        t.setAttribute("aria-selected", String(on)); t.tabIndex = on ? 0 : -1;
        var panel = document.getElementById(t.getAttribute("aria-controls"));
        if (panel) panel.hidden = !on;
      });
      if (focus) tab.focus();
      var url = tab.getAttribute("data-url");
      if (url0) url0.textContent = url.replace("https://", "");
      frame0.setAttribute("data-src", url);
      frame0.title = "Превью сайта: " + tab.textContent;
      if (frame0.src && frame0.src !== url) {
        dev0.classList.remove("is-loaded");
        frame0.addEventListener("load", function () { dev0.classList.add("is-loaded"); }, { once: true });
        frame0.src = url;
      }
      if (tab.scrollIntoView && window.innerWidth < 600) tab.scrollIntoView({ block: "nearest", inline: "center", behavior: reduce ? "auto" : "smooth" });
    };
    tabs.forEach(function (t, i) {
      t.addEventListener("click", function () { select(t); });
      t.addEventListener("keydown", function (e) {
        if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
        e.preventDefault();
        select(tabs[(i + (e.key === "ArrowRight" ? 1 : -1) + tabs.length) % tabs.length], true);
      });
    });
  }
})();
