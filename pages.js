/* =========================================================
   Yunwang Trading — behaviour for all pages of the multi-page site
   1. Bilingual EN / 中文 (EN default)
   2. Mobile navigation
   3. Product image switcher (thumbnails)
   4. Lightbox
   5. Scroll reveal
   6. Contact form -> mailto
   ========================================================= */

(function () {
  "use strict";

  document.documentElement.classList.add("js");

  var STORE_KEY = "yw_lang";
  var DEFAULT_LANG = "en";

  /* ---------- 1. Bilingual ---------- */

  function setText(el, value) {
    if (!el || value == null) return;
    for (var i = 0; i < el.childNodes.length; i++) {
      var node = el.childNodes[i];
      if (node.nodeType === 3 && node.nodeValue.trim() !== "") {
        node.nodeValue = value;
        return;
      }
    }
    el.appendChild(document.createTextNode(value));
  }

  function applyLang(lang) {
    var isZh = lang === "zh";
    document.documentElement.lang = isZh ? "zh-CN" : "en";

    document.querySelectorAll("[data-zh]").forEach(function (el) {
      setText(el, el.getAttribute(isZh ? "data-zh" : "data-en"));
    });

    document.querySelectorAll("[data-zh-html]").forEach(function (el) {
      el.innerHTML = el.getAttribute(isZh ? "data-zh-html" : "data-en-html");
    });

    document.querySelectorAll("[data-zh-ph]").forEach(function (el) {
      el.placeholder = el.getAttribute(isZh ? "data-zh-ph" : "data-en-ph");
    });

    document.querySelectorAll(".lang-switch button").forEach(function (btn) {
      btn.setAttribute("aria-pressed", String(btn.dataset.lang === lang));
    });

    var t = document.querySelector("title");
    if (t && t.dataset.zh && t.dataset.en) {
      t.textContent = isZh ? t.dataset.zh : t.dataset.en;
    }

    try { localStorage.setItem(STORE_KEY, lang); } catch (e) { /* private mode */ }
  }

  var saved = DEFAULT_LANG;
  try { saved = localStorage.getItem(STORE_KEY) || DEFAULT_LANG; } catch (e) { /* noop */ }
  applyLang(saved);

  document.querySelectorAll(".lang-switch button").forEach(function (btn) {
    btn.addEventListener("click", function () { applyLang(btn.dataset.lang); });
  });

  /* ---------- 2. Mobile nav ---------- */

  var navToggle = document.getElementById("navToggle");
  var nav = document.getElementById("nav");

  if (navToggle && nav) {
    navToggle.addEventListener("click", function () { nav.classList.toggle("open"); });
    nav.querySelectorAll("a").forEach(function (a) {
      a.addEventListener("click", function () { nav.classList.remove("open"); });
    });
  }

  /* ---------- 3. Product image switcher ---------- */

  var mainImg = document.getElementById("detailMain");
  var thumbs = document.querySelectorAll(".thumbs button");

  if (mainImg && thumbs.length) {
    thumbs.forEach(function (btn) {
      btn.addEventListener("click", function () {
        var src = btn.dataset.src;
        if (!src) return;
        mainImg.src = src;
        thumbs.forEach(function (b) { b.classList.remove("active"); });
        btn.classList.add("active");
      });
    });
  }

  /* ---------- 4. Lightbox ---------- */

  var lb = document.getElementById("lightbox");
  var lbImg = lb ? lb.querySelector("img") : null;

  function openLb(src) {
    if (!lb || !lbImg || !src) return;
    lbImg.src = src;
    lb.classList.add("open");
  }
  function closeLb() {
    if (!lb) return;
    lb.classList.remove("open");
    lbImg.src = "";
  }

  document.addEventListener("click", function (evt) {
    var shot = evt.target.closest("[data-lightbox]");
    if (shot) {
      openLb(shot.dataset.lightbox || shot.dataset.src || (shot.querySelector("img") || {}).src);
      return;
    }
    if (lb && (evt.target === lb || evt.target.classList.contains("lightbox-close"))) closeLb();
  });

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") closeLb();
  });

  /* ---------- 5. Reveal ---------- */

  var revealEls = document.querySelectorAll(".reveal");

  if ("IntersectionObserver" in window && revealEls.length) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("in");
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });

    revealEls.forEach(function (el, i) {
      el.style.transitionDelay = (i % 3) * 70 + "ms";
      io.observe(el);
    });
  } else {
    revealEls.forEach(function (el) { el.classList.add("in"); });
  }

  /* ---------- 6. Contact form ---------- */

  var form = document.getElementById("enquiryForm");
  if (form) {
    form.addEventListener("submit", function (evt) {
      evt.preventDefault();
      var isZh = document.documentElement.lang === "zh-CN";
      var get = function (n) { return (form.elements[n] && form.elements[n].value.trim()) || "-"; };

      var subject = "Enquiry / 询价 — " + get("product") + " — " + get("name");
      var body = [
        "Name: " + get("name"),
        "Company: " + get("company"),
        "Email: " + get("email"),
        "Country: " + get("country"),
        "Product: " + get("product"),
        "",
        "Specification & quantity:",
        get("message")
      ].join("\n");

      window.location.href = "mailto:632677671@qq.com" +
        "?subject=" + encodeURIComponent(subject) +
        "&body=" + encodeURIComponent(body);

      var s = document.getElementById("formStatus");
      if (s) {
        s.textContent = isZh
          ? "已生成邮件，发送后我们会在 24 小时内回复。"
          : "Your mail client is opening with the enquiry filled in — we reply within 24 hours.";
        s.style.display = "block";
      }
    });
  }

  /* ---------- Year ---------- */

  var yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  /* ---------- Footer product count / misc ---------- */
})();
