(function () {
  "use strict";

  var root = document.documentElement.getAttribute("data-base") || "";
  var page = document.documentElement.getAttribute("data-page") || "";
  var cfg = window.HERMES || {};

  var NAV = [
    ["", "Реестр", "home"],
    ["payouts/", "Выплаты", "payouts"],
    ["news/", "Новости", "news"],
    ["scheme/", "Схема", "scheme"],
    ["docs/", "Документы", "docs"],
    ["verify/", "Проверка", "verify"],
    ["about/", "О нас", "about"]
  ];

  function contact(text) {
    if (cfg.tg) {
      var url = "https://t.me/" + cfg.tg;
      if (text) url += "?text=" + encodeURIComponent(text);
      return url;
    }
    return "https://wa.me/" + (cfg.wa || "") + "?text=" + encodeURIComponent(text || "Здравствуйте! Пишу по реестру «Гермес».");
  }

  var top = document.getElementById("site-top");
  if (top) {
    var nav = NAV.map(function (n) {
      var href = n[0] ? root + n[0] : root + "#registry";
      return '<a href="' + href + '"' + (n[2] === page ? ' aria-current="page"' : "") + ">" + n[1] + "</a>";
    }).join("");
    top.className = "top";
    top.innerHTML =
      '<div class="wrap">' +
        '<a class="brand" href="' + root + '">' +
          '<span class="mark">Г</span>' +
          '<span><b>Гермес</b><small>возврат средств · реестр дел</small></span>' +
        "</a>" +
        '<button class="nav-btn" type="button" aria-label="Меню" aria-expanded="false"><span></span><span></span><span></span></button>' +
        '<nav class="top-nav">' + nav + "</nav>" +
        '<a class="top-cta" href="' + contact() + '" target="_blank" rel="noopener">Написать оператору</a>' +
      "</div>";

    var navBtn = top.querySelector(".nav-btn");
    if (navBtn) {
      navBtn.addEventListener("click", function (e) {
        e.stopPropagation();
        var open = top.classList.toggle("open");
        navBtn.setAttribute("aria-expanded", open ? "true" : "false");
      });
      document.addEventListener("click", function (e) {
        if (top.contains(e.target)) return;
        top.classList.remove("open");
        navBtn.setAttribute("aria-expanded", "false");
      });
    }
  }

  Array.prototype.forEach.call(document.querySelectorAll("[data-cfg]"), function (el) {
    var v = cfg[el.getAttribute("data-cfg")];
    if (v != null) el.textContent = v;
  });

  var foot = document.getElementById("site-foot");
  if (foot) {
    foot.className = "foot";
    foot.innerHTML =
      '<div class="wrap">' +
        '<div class="foot-grid">' +
          "<div>" +
            '<a class="brand" href="' + root + '">' +
              '<span class="mark">Г</span>' +
              '<span><b>Гермес</b><small>возврат средств</small></span>' +
            "</a>" +
            "<p>" + (cfg.legal || "") + "<br>БИН " + (cfg.bin || "") + "</p>" +
            "<p>" + (cfg.address || "") + "</p>" +
            "<p>Свидетельство о регистрации " + (cfg.license || "") + "</p>" +
            "<p>" + (cfg.hours || "") + "</p>" +
          "</div>" +
          "<div><h4>реестр</h4><ul>" +
            '<li><a href="' + root + '#registry">Все дела</a></li>' +
            '<li><a href="' + root + 'payouts/">Лента выплат</a></li>' +
            '<li><a href="' + root + 'status/">Проверить заявку</a></li>' +
            '<li><a href="' + root + 'verify/">Проверка документа</a></li>' +
          "</ul></div>" +
          "<div><h4>компания</h4><ul>" +
            '<li><a href="' + root + 'about/">О нас</a></li>' +
            '<li><a href="' + root + 'scheme/">Схема работы</a></li>' +
            '<li><a href="' + root + 'regulators/">Регуляторы</a></li>' +
            '<li><a href="' + root + 'news/">Новости</a></li>' +
            '<li><a href="' + root + 'docs/">Документы</a></li>' +
            '<li><a href="' + root + 'legal/">Оферта</a></li>' +
            '<li><a href="' + root + 'privacy/">Приватность</a></li>' +
          "</ul></div>" +
          "<div><h4>связь</h4><ul>" +
            '<li><a href="tel:' + String(cfg.phone || "").replace(/[^\d+]/g, "") + '">' + (cfg.phone || "") + "</a></li>" +
            '<li><a href="' + contact() + '" target="_blank" rel="noopener">Telegram</a></li>' +
            '<li><a href="mailto:' + (cfg.email || "") + '">' + (cfg.email || "") + "</a></li>" +
            '<li><a href="https://' + (cfg.site || "") + '" target="_blank" rel="noopener">' + (cfg.site || "") + "</a></li>" +
          "</ul></div>" +
        "</div>" +
        '<div class="foot-bot">' +
          "<span>© 2023–2026 " + (cfg.legal || "") + ". Реестр обновлён 18.12.2026.</span>" +
          "<span>Суммы в реестре округлены. Не является публичной офертой, кроме раздела «Оферта».</span>" +
        "</div>" +
      "</div>";
  }
})();
