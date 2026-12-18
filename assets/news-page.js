(function () {
  "use strict";

  var root = document.documentElement.getAttribute("data-base") || "";
  var box = document.getElementById("news-box");
  var slug = new URLSearchParams(location.search).get("a");
  var NEWS = window.NEWS || [];

  function esc(s) {
    return String(s).replace(/[&<>"]/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c];
    });
  }

  function date(iso) { return iso.split("-").reverse().join("."); }

  function longDate(iso) {
    var M = ["января", "февраля", "марта", "апреля", "мая", "июня", "июля", "августа", "сентября", "октября", "ноября", "декабря"];
    var p = iso.split("-");
    return +p[2] + " " + M[+p[1] - 1] + " " + p[0];
  }

  function img(src) {
    return root + src.replace(/^\.?\//, "");
  }

  function find(s) {
    for (var i = 0; i < NEWS.length; i++) if (NEWS[i].slug === s) return NEWS[i];
    return null;
  }

  function card(a) {
    return '<a class="news-card" href="?a=' + encodeURIComponent(a.slug) + '">' +
      '<div class="ph"><img src="' + esc(img(a.img)) + '" alt="" loading="lazy"></div>' +
      '<div class="body">' +
      '<div class="news-meta"><span class="tag">' + esc(a.tag) + "</span><span>" + date(a.date) + "</span><span>" + a.read + " мин</span></div>" +
      "<h3>" + esc(a.title) + "</h3>" +
      "<p>" + esc(a.lead) + "</p>" +
      '<span class="more">читать</span>' +
      "</div></a>";
  }

  if (slug) {
    var a = find(slug);
    if (!a) {
      box.innerHTML = '<div class="result bad"><h3>Материал не найден</h3><p>Возможно, ссылка устарела.</p><a class="sec-link" href="./">все материалы</a></div>';
      return;
    }
    document.title = a.title + " — Гермес";
    box.innerHTML =
      '<article class="article">' +
        '<div class="meta"><span class="tag">' + esc(a.tag) + "</span><span>" + longDate(a.date) + "</span><span>" + a.read + " мин чтения</span></div>" +
        "<h1>" + esc(a.title) + "</h1>" +
        '<p class="lead">' + esc(a.lead) + "</p>" +
        '<div class="hero-img"><img src="' + esc(img(a.img)) + '" alt=""></div>' +
        '<div class="prose">' + a.body.map(function (p) { return "<p>" + esc(p) + "</p>"; }).join("") + "</div>" +
        (a.links && a.links.length
          ? '<div class="sources"><b>первоисточники</b><ul>' +
            a.links.map(function (l) {
              return '<li><a href="' + esc(l.u) + '" target="_blank" rel="noopener">' + esc(l.t) + "</a></li>";
            }).join("") + "</ul></div>"
          : "") +
        '<a class="back" href="./">← все материалы</a>' +
      "</article>";
    return;
  }

  document.title = "Новости и разборы — Гермес";
  box.innerHTML = '<div class="news-grid">' + NEWS.map(card).join("") + "</div>";
})();
