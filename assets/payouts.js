(function () {
  "use strict";

  var R = window.Registry;
  var data = window.REGISTRY_PAYOUTS || { items: [] };
  var items = data.items || [];

  function esc(s) {
    return String(s).replace(/[&<>"]/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c];
    });
  }

  var TONES = ["#22392f", "#2a3b2c", "#333a28", "#3a3428", "#26333a", "#33303a", "#2f2b24", "#203a36"];

  function tone(s) {
    var h = 0x811c9dc5;
    for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; }
    return TONES[h % TONES.length];
  }

  function initials(s) {
    var p = String(s).split(/\s+/).filter(Boolean);
    return p.slice(0, 2).map(function (w) { return w.charAt(0).toUpperCase() + "."; }).join("");
  }

  var total = items.reduce(function (a, p) { return a + p.a; }, 0);
  var max = items.reduce(function (a, p) { return Math.max(a, p.a); }, 0);
  var avg = items.length ? total / items.length : 0;

  var stats = document.getElementById("pay-stats");
  if (stats) {
    [
      ["payouts", R.group(items.length), "выплат за 20 дней", "по данным реестра"],
      ["sum", R.money(total), "общая сумма", "округлённо"],
      ["avg", R.money(avg), "средняя выплата", "по 40 делам"],
      ["max", R.money(max), "крупнейшая", "дело из реестра"]
    ].forEach(function (s) {
      var d = document.createElement("div");
      d.className = "stat";
      var b = document.createElement("b");
      b.textContent = s[1];
      var t = document.createElement("span");
      t.textContent = s[2];
      var sm = document.createElement("small");
      sm.textContent = s[3];
      d.appendChild(b); d.appendChild(t); d.appendChild(sm);
      stats.appendChild(d);
    });
  }

  var list = document.getElementById("pay-list");
  if (!list) return;

  list.innerHTML = items.map(function (p) {
    return '<div class="pay-row">' +
      '<span class="ava" style="--bg:' + tone(p.s) + '" aria-hidden="true">' + initials(p.s) + "</span>" +
      '<span class="d">' + R.date(p.d) + "</span>" +
      '<span class="who">' + esc(p.s) + "<small>" + esc(p.c) + "</small></span>" +
      '<span class="a">' + R.exact(p.a) + "</span>" +
      '<span class="p">' + esc(p.p) + "</span>" +
      "</div>";
  }).join("");
})();
