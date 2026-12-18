(function () {
  "use strict";

  var N = window.HERMES_NETWORK;
  var box = document.getElementById("reg-list");
  if (!N || !box) return;

  var chips = document.getElementById("reg-chips");
  var input = document.getElementById("reg-q");
  var count = document.getElementById("reg-count");
  var exBox = document.getElementById("ex-list");
  var prBox = document.getElementById("pr-list");
  var region = "all";

  var REGIONS = [
    ["all", "Все"],
    ["kz", "Казахстан"],
    ["cis", "СНГ"],
    ["us", "США и Канада"],
    ["eu", "Европа"],
    ["asia", "Азия"],
    ["offshore", "Офшоры"],
    ["other", "Прочие"]
  ];

  var STCLASS = {
    "производство": "work",
    "запрос": "req",
    "жалоба": "comp",
    "реестр": "reg",
    "партнёр": "partner",
    "закрыто": "closed"
  };

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  function esc(s) {
    return String(s).replace(/[&<>"]/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c];
    });
  }

  function badge(status) {
    return '<span class="net-st ' + (STCLASS[status] || "reg") + '"><i></i>' + esc(status) + "</span>";
  }

  function regById(id) {
    for (var i = 0; i < N.regulators.length; i++) if (N.regulators[i].id === id) return N.regulators[i];
    return null;
  }

  function matches(r, q) {
    if (region !== "all" && r.region !== region) return false;
    if (!q) return true;
    var hay = (r.name + " " + r.short + " " + r.country + " " + r.role + " " + r.note).toLowerCase();
    return hay.indexOf(q) !== -1;
  }

  function card(r) {
    var a = el("a", "reg-card");
    a.id = "r-" + r.id;
    a.href = r.url;
    a.target = "_blank";
    a.rel = "noopener";
    a.innerHTML =
      '<div class="reg-top"><span class="cc">' + esc(r.cc) + "</span>" + badge(r.status) + "</div>" +
      "<h3>" + esc(r.short) + "</h3>" +
      '<div class="reg-full">' + esc(r.name) + "</div>" +
      '<p class="reg-role">' + esc(r.role) + "</p>" +
      '<p class="reg-note">' + esc(r.note) + "</p>" +
      '<div class="reg-foot"><span>' + esc(r.ref) + "</span>" +
        (r.cases ? "<span>" + r.cases + " дел</span>" : "<span>справочно</span>") +
        '<span class="go">сайт ↗</span></div>';
    return a;
  }

  function render() {
    var q = (input && input.value || "").trim().toLowerCase();
    var list = N.regulators.filter(function (r) { return matches(r, q); });
    box.innerHTML = "";
    list.forEach(function (r) { box.appendChild(card(r)); });
    if (!list.length) box.innerHTML = '<div class="net-empty">Ничего не найдено. Попробуйте «CySEC», «Сейшелы» или «Финляндия».</div>';
    if (count) count.textContent = "показано " + list.length + " из " + N.regulators.length;
  }

  function chip(label, value, total) {
    var b = el("button", "chip" + (value === region ? " on" : ""));
    b.type = "button";
    b.setAttribute("data-region", value);
    b.innerHTML = esc(label) + (total != null ? ' <b>' + total + "</b>" : "");
    b.addEventListener("click", function () {
      region = value;
      Array.prototype.forEach.call(chips.querySelectorAll(".chip"), function (c) {
        c.classList.toggle("on", c.getAttribute("data-region") === value);
      });
      render();
    });
    return b;
  }

  if (chips) {
    chips.innerHTML = "";
    REGIONS.forEach(function (pair) {
      var n = pair[0] === "all" ? N.regulators.length : N.regulators.filter(function (r) { return r.region === pair[0]; }).length;
      chips.appendChild(chip(pair[1], pair[0], n));
    });
  }

  if (input) {
    input.addEventListener("input", render);
  }

  render();

  if (exBox) {
    exBox.innerHTML = "";
    N.exchanges.forEach(function (e) {
      var row = el("div", "ex-row");
      row.id = "ex-" + e.slug;

      var who = el("div", "ex-who");
      who.appendChild(el("b", null, e.name));
      who.appendChild(el("span", null, e.country));
      who.appendChild(el("p", null, e.note));

      var reg = regById(e.reg);
      var regCell = el("div", "ex-reg");
      if (reg) {
        var a = el("a", null, reg.short);
        a.href = "#r-" + reg.id;
        regCell.appendChild(a);
        regCell.appendChild(el("span", null, reg.ref));
      } else {
        regCell.appendChild(el("span", "dim", "нет активного органа"));
      }

      var proc = el("div", "ex-proc", e.proceeding);
      var num = el("div", "ex-cases", String(e.cases));
      var st = el("div", "ex-st");
      st.innerHTML = badge(e.status);

      row.appendChild(who);
      row.appendChild(regCell);
      row.appendChild(proc);
      row.appendChild(num);
      row.appendChild(st);
      exBox.appendChild(row);
    });
  }

  if (prBox) {
    prBox.innerHTML = "";
    N.projects.forEach(function (p) {
      var row = el("div", "pr-row");
      row.id = "pr-" + p.slug;
      row.innerHTML =
        '<div class="pr-name"><b>' + esc(p.name) + "</b><span>" + esc(p.domain) + "</span></div>" +
        '<div class="pr-country">' + esc(p.country) + "</div>" +
        '<div class="pr-status">' + esc(p.status) + "</div>" +
        '<div class="pr-cases">' + p.cases + " дел</div>" +
        '<p class="pr-note">' + esc(p.note) + "</p>";
      prBox.appendChild(row);
    });
  }

  var hash = location.hash;
  if (hash.length > 1) {
    var target = document.getElementById(hash.slice(1));
    if (target) setTimeout(function () { target.scrollIntoView({ block: "center" }); }, 60);
  }
})();
