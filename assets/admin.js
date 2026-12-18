(function () {
  "use strict";

  var R = window.Registry;
  var KEY = "hermes2026";
  var AUTH = "hermes.adm";
  var GH = "hermes.gh";
  var NOTES = "hermes.notes";
  var PINS = "hermes.pins";
  var PAGE = 50;

  var EX = ["Garantex", "FTX", "Bitzlato", "Bybit", "EXMO", "Cryptopia", "Binance", "WEX", "Huobi", "KuCoin", "LocalBitcoins", "OKX", "Bitfinex", "BitGrail"];
  var PR = ["Hermes Farm", "Aurum Capital", "Solaris Trade", "TonStake", "Nomad Finance", "Zenith Capital", "KazMining", "BitCluster", "Steppe Mining", "AlfaCoin"];
  var ST = ["Проверка адреса", "Запрос в банк", "Пакет документов", "Согласование выплаты", "Выплачено", "Закрыто"];
  var MONTHS = ["январе", "феврале", "марте", "апреле", "мае", "июне", "июле", "августе", "сентябре", "октябре", "ноябре", "декабре"];

  var ADDED = mergeAdded(window.REGISTRY_ADDED || [], readJSON("hermes.added", []));
  var PATCH = mergePatch(window.REGISTRY_PATCH || {}, readJSON("hermes.patch", {}));
  var all = [];
  var notes = readJSON(NOTES, {});
  var pins = readJSON(PINS, {});
  var editing = null;
  var page = 1;
  var q = "";
  var stFilter = "";
  var sel = {};

  function $(id) { return document.getElementById(id); }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c];
    });
  }
  function readJSON(k, dflt) {
    try { return JSON.parse(localStorage.getItem(k) || "null") || dflt; } catch (e) { return dflt; }
  }
  function group(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, "\u00A0"); }
  function today() { return new Date().toISOString().slice(0, 10); }

  /* ---------- слияние и сохранение ---------- */

  function mergeAdded(a, b) {
    var by = {};
    (a || []).forEach(function (x) { if (x && x.n) by[x.n] = x; });
    (b || []).forEach(function (x) {
      if (!x || !x.n) return;
      var p = by[x.n];
      if (!p || (x.u || 0) >= (p.u || 0)) by[x.n] = x;
    });
    return Object.keys(by).map(function (k) { return by[k]; });
  }

  function mergePatch(a, b) {
    var out = {}, k;
    for (k in a) if (Object.prototype.hasOwnProperty.call(a, k)) out[k] = a[k];
    for (k in b) {
      if (!Object.prototype.hasOwnProperty.call(b, k)) continue;
      var p = out[k];
      if (!p || (b[k].u || 0) >= (p.u || 0)) out[k] = b[k];
    }
    return out;
  }

  function persist() {
    window.REGISTRY_ADDED = ADDED;
    window.REGISTRY_PATCH = PATCH;
    try {
      localStorage.setItem("hermes.added", JSON.stringify(ADDED));
      localStorage.setItem("hermes.patch", JSON.stringify(PATCH));
    } catch (e) {}
  }

  /* ---------- вход ---------- */

  var gate = $("adm-gate");
  var box = $("adm");

  function open() {
    gate.hidden = true;
    box.hidden = false;
    all = R.cases();
    render();
  }

  $("gate-form").addEventListener("submit", function (e) {
    e.preventDefault();
    if ($("gate-key").value.trim() === KEY) {
      localStorage.setItem(AUTH, String(Date.now() + 30 * 86400000));
      open();
    } else {
      $("gate-err").hidden = false;
    }
  });

  var savedAuth = +localStorage.getItem(AUTH) || 0;
  if (savedAuth > Date.now()) open();

  /* ---------- состояние формы ---------- */

  function notesOf(no) { return notes[no] || ""; }

  function baseOf(no) {
    for (var i = 0; i < all.length; i++) if (all[i].n === no) return all[i];
    for (var j = 0; j < ADDED.length; j++) if (ADDED[j].n === no) return ADDED[j];
    return null;
  }

  function nextNo() {
    var max = 45799;
    all.forEach(function (x) {
      var m = /(\d+)$/.exec(x.n || "");
      if (m && +m[1] >= 45800 && +m[1] > max) max = +m[1];
    });
    ADDED.forEach(function (x) {
      var m = /(\d+)$/.exec(x.n || "");
      if (m && +m[1] >= 45800 && +m[1] > max) max = +m[1];
    });
    return "KZ-2026-" + String(max + 1).padStart(5, "0");
  }

  function codeFromSum(sum) {
    var a = String(Math.round(sum / 100000));
    var b = String(Math.round(sum / 10000));
    var p = a.slice(-4).padStart(4, "0");
    return p === "0000" ? b.slice(-4).padStart(4, "0") : p;
  }

  function siteOf(pr) {
    return String(pr).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") + ".io";
  }

  function noteByStatus(st) {
    return {
      "Проверка адреса": "сверяем адрес регистрации и отделение банка",
      "Запрос в банк": "банк подтверждает платёж и остаток по счёту",
      "Пакет документов": "пакет собран — договор, выписки, переписка",
      "Согласование выплаты": "сумма согласована с банком-партнёром",
      "Выплачено": "сумма зачислена на счёт клиента",
      "Закрыто": "дело закрыто, претензий нет"
    }[st] || "дело в работе";
  }

  function template(v) {
    var p = String(v.y || "2024-11").split("-");
    var y = +p[0] || 2024;
    var m = (+p[1] || 11) - 1;
    var stop = new Date(Date.UTC(y, m + 9, 1));
    return "В " + MONTHS[m] + " " + y + " средства заведены на " + v.x + " и переведены в " + v.p +
      " под 11% в месяц. В " + MONTHS[stop.getUTCMonth()] + " " + stop.getUTCFullYear() +
      " вывод остановился, сайт " + siteOf(v.p) + " перестал открываться. " +
      "Дело принято " + R.longDate(v.d) + "; " + noteByStatus(v.st) + ".";
  }

  function fillSelect(el, list) {
    el.innerHTML = list.map(function (v) { return "<option>" + esc(v) + "</option>"; }).join("");
  }
  fillSelect($("f-ex"), EX);
  fillSelect($("f-pr"), PR);

  function codeOf(item) {
    return String(pins[item.n] || "").replace(/\D/g, "") || codeFromSum(item.a);
  }

  function linkOf(no) {
    return new URL("../case/?no=" + encodeURIComponent(no), location.href).href;
  }

  function clientText(item, code) {
    return "Здравствуйте! Ваше дело " + item.n + " в публичном реестре HERMES.\n" +
      "Сумма: " + Math.round(item.a).toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ") + " ₸\n" +
      "Код доступа: " + code + "\n" +
      "Откройте дело: " + linkOf(item.n) + "\n\n" +
      "Введите код на странице — откроется карточка с историей, биржей и этапом. " +
      "Код действует 30 дней, при необходимости продлим.";
  }

  function openForm(item) {
    editing = item || null;
    $("adm-form").hidden = false;
    $("adm-form-title").textContent = item ? "Правка дела" : "Новое дело";
    var no = item ? item.n : nextNo();
    $("adm-form-no").textContent = no;
    $("f-name").value = item ? item.s : "";
    $("f-city").value = item ? item.c : "";
    $("f-sum").value = item ? item.a : "";
    $("f-code").value = "";
    $("f-ex").value = item && EX.indexOf(item.x) >= 0 ? item.x : EX[0];
    $("f-pr").value = item && PR.indexOf(item.p) >= 0 ? item.p : PR[0];
    $("f-st").value = item ? item.st : "Согласование выплаты";
    $("f-date").value = item ? item.d : today();
    $("f-entry").value = item && item.y ? item.y : "";
    $("f-hist").value = item ? item.o : "";
    $("f-note").value = item ? notesOf(item.n) : "";
    $("adm-del").hidden = !item;
    $("adm-copy").hidden = !item;
    $("adm-form-hint").textContent = item
      ? "текущий код: " + codeOf(item) + " — введите другой, чтобы сменить"
      : "";
    $("adm-form").scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function closeForm() {
    editing = null;
    $("adm-form").hidden = true;
  }

  $("f-sum").addEventListener("input", function (e) {
    if (editing) return;
    var v = +e.target.value;
    $("adm-form-hint").textContent = v >= 1000000 ? "код по умолчанию: " + codeFromSum(v) : "";
  });

  $("adm-new").addEventListener("click", function () { openForm(null); });
  $("adm-cancel").addEventListener("click", closeForm);

  $("adm-form").addEventListener("submit", function (e) {
    e.preventDefault();
    var sum = +$("f-sum").value;
    if (!(sum >= 1000000)) { msg("сумма — от 1 000 000 ₸", true); return; }
    var no = editing ? editing.n : nextNo();
    var code = ($("f-code").value || "").replace(/\D/g, "");
    if (code && code.length !== 4) { msg("код — ровно 4 цифры", true); return; }
    if (!code) code = codeFromSum(sum);

    var v = {
      s: $("f-name").value.trim(),
      c: $("f-city").value.trim(),
      a: sum,
      st: $("f-st").value,
      d: $("f-date").value || today(),
      x: $("f-ex").value,
      p: $("f-pr").value,
      y: $("f-entry").value || "",
      o: $("f-hist").value.trim(),
      h: codeHash(no, code),
      real: 1,
      u: Date.now()
    };
    if (!v.s || !v.c) { msg("имя и город обязательны", true); return; }
    if (!v.o) v.o = template(v);

    var i = ADDED.findIndex(function (x) { return x.n === no; });
    if (i >= 0) ADDED[i] = Object.assign({}, ADDED[i], v, { n: no });
    else if (editing) PATCH[no] = Object.assign({}, PATCH[no] || {}, v);
    else ADDED.push(Object.assign({ n: no }, v));

    notes[no] = $("f-note").value.trim();
    localStorage.setItem(NOTES, JSON.stringify(notes));
    pins[no] = code;
    localStorage.setItem(PINS, JSON.stringify(pins));

    persist();
    closeForm();
    refresh();
    msg("сохранено: " + no + " · код " + code + " — кнопка «Сообщение клиенту» в карточке дела", false);
  });

  $("adm-copy").addEventListener("click", function () {
    if (!editing) return;
    var text = clientText(editing, codeOf(editing));
    function done() { msg("текст для клиента скопирован · код " + codeOf(editing), false); }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done, function () { fallback(); });
    } else fallback();
    function fallback() {
      var ta = document.createElement("textarea");
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand("copy"); done(); } catch (e) { msg(text, false); }
      document.body.removeChild(ta);
    }
  });

  $("adm-del").addEventListener("click", function () {
    if (!editing) return;
    var no = editing.n;
    if (!confirm("Удалить " + no + " из реестра?")) return;
    ADDED = ADDED.filter(function (x) { return x.n !== no; });
    delete PATCH[no];
    delete pins[no];
    localStorage.setItem(PINS, JSON.stringify(pins));
    persist();
    closeForm();
    refresh();
    msg("удалено: " + no, false);
  });

  /* ---------- таблица ---------- */

  function source(x) {
    if (ADDED.some(function (a) { return a.n === x.n; })) return "добавлено";
    if (PATCH[x.n]) return "правка";
    return x.live ? "живое" : "база";
  }

  function filtered() {
    var s = q.trim().toLowerCase();
    return all.filter(function (x) {
      if (stFilter && x.st !== stFilter) return false;
      if (!s) return true;
      return (x.n + " " + x.s + " " + x.c).toLowerCase().indexOf(s) >= 0;
    });
  }

  function render() {
    var list = filtered();
    var pages = Math.max(1, Math.ceil(list.length / PAGE));
    if (page > pages) page = pages;
    var slice = list.slice((page - 1) * PAGE, page * PAGE);

    var head = group(all.length) + " реальных";
    if (list.length !== all.length) head = "найдено " + group(list.length) + " из " + group(all.length);
    $("adm-count").textContent = head + " · добавлено " + ADDED.length +
      " · правок " + Object.keys(PATCH).length + " · база " + group(R.meta.total) + " скрыта";
    $("adm-page").textContent = page + " / " + pages;

    $("adm-body").innerHTML = slice.map(function (x) {
      return '<tr data-no="' + esc(x.n) + '">' +
        '<td><input type="checkbox" class="adm-check" data-no="' + esc(x.n) + '"' + (sel[x.n] ? " checked" : "") + "></td>" +
        '<td class="mono">' + esc(x.n) + "</td>" +
        "<td>" + esc(x.s) + "</td>" +
        "<td>" + esc(x.c) + "</td>" +
        '<td class="num mono">' + group(x.a) + "</td>" +
        '<td><span class="dot ' + R.statusClass(x.st) + '"></span>' + esc(x.st) + "</td>" +
        '<td class="mono">' + esc(R.date(x.d)) + "</td>" +
        "<td>" + source(x) + "</td>" +
        "</tr>";
    }).join("");

    $("adm-bulk").hidden = !Object.keys(sel).length;
    $("adm-sel").textContent = "выбрано " + Object.keys(sel).length;
  }

  function refresh() {
    all = R.cases();
    render();
  }

  $("adm-body").addEventListener("click", function (e) {
    var tr = e.target.closest("tr[data-no]");
    if (!tr) return;
    if (e.target.classList.contains("adm-check")) {
      var no = tr.getAttribute("data-no");
      if (e.target.checked) sel[no] = 1; else delete sel[no];
      $("adm-bulk").hidden = !Object.keys(sel).length;
      $("adm-sel").textContent = "выбрано " + Object.keys(sel).length;
      return;
    }
    openForm(baseOf(tr.getAttribute("data-no")));
  });

  $("adm-all").addEventListener("change", function (e) {
    filtered().slice((page - 1) * PAGE, page * PAGE).forEach(function (x) {
      if (e.target.checked) sel[x.n] = 1; else delete sel[x.n];
    });
    render();
  });

  $("adm-q").addEventListener("input", function (e) {
    q = e.target.value;
    page = 1;
    render();
  });
  $("adm-st").addEventListener("change", function (e) {
    stFilter = e.target.value;
    page = 1;
    render();
  });
  $("adm-prev").addEventListener("click", function () { if (page > 1) { page--; render(); } });
  $("adm-next").addEventListener("click", function () { page++; render(); });

  $("adm-bulk-go").addEventListener("click", function () {
    var st = $("adm-bulk-st").value;
    if (!st) return;
    Object.keys(sel).forEach(function (no) {
      if (ADDED.some(function (x) { return x.n === no; })) {
        ADDED = ADDED.map(function (x) { return x.n === no ? Object.assign({}, x, { st: st, u: Date.now() }) : x; });
      } else {
        PATCH[no] = Object.assign({}, PATCH[no] || {}, { st: st, u: Date.now() });
      }
    });
    persist();
    sel = {};
    $("adm-bulk-st").value = "";
    refresh();
    msg("статус обновлён у выбранных дел", false);
  });

  /* ---------- публикация ---------- */

  function msg(text, bad) {
    var el = $("adm-msg");
    el.hidden = false;
    el.textContent = text;
    el.className = "adm-msg" + (bad ? " bad" : "");
  }

  function addedText() {
    return "// дела, добавленные из админки: руками не править, файл перезаписывает /admin/\n" +
      "window.REGISTRY_ADDED=" + JSON.stringify(ADDED) + ";\n";
  }

  function patchText() {
    return "// правки дел из админки: руками не править, файл перезаписывает /admin/\n" +
      "window.REGISTRY_PATCH=" + JSON.stringify(PATCH) + ";\n";
  }

  function b64(s) {
    var bytes = new TextEncoder().encode(s);
    var out = "";
    for (var i = 0; i < bytes.length; i += 0x8000) {
      out += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
    }
    return btoa(out);
  }

  function ghCfg() { return readJSON(GH, {}); }

  function saveGh() {
    localStorage.setItem(GH, JSON.stringify({
      owner: $("gh-owner").value.trim(),
      repo: $("gh-repo").value.trim(),
      branch: $("gh-branch").value.trim() || "main",
      token: $("gh-token").value.trim()
    }));
    msg("реквизиты запомнены", false);
  }

  function putFile(path, text, message) {
    var c = ghCfg();
    if (!c.owner || !c.repo || !c.token) {
      return Promise.reject(new Error("заполните владельца, репозиторий и токен"));
    }
    var base = "https://api.github.com/repos/" + c.owner + "/" + c.repo + "/contents/" + path;
    var headers = {
      "Authorization": "Bearer " + c.token,
      "Accept": "application/vnd.github+json",
      "Content-Type": "application/json"
    };
    return fetch(base + "?ref=" + encodeURIComponent(c.branch), { headers: headers })
      .then(function (r) {
        if (r.status === 404) return null;
        if (!r.ok) return r.json().then(function (j) { throw new Error(j.message || r.statusText); });
        return r.json();
      })
      .then(function (j) {
        var body = { message: message, content: b64(text), branch: c.branch };
        if (j && j.sha) body.sha = j.sha;
        return fetch(base, { method: "PUT", headers: headers, body: JSON.stringify(body) });
      })
      .then(function (r) {
        if (!r.ok) return r.json().then(function (j) { throw new Error(j.message || r.statusText); });
        return r.json();
      });
  }

  $("gh-save").addEventListener("click", saveGh);

  $("gh-push").addEventListener("click", function () {
    saveGh();
    persist();
    msg("отправляю…", false);
    var m = "админка: дела и правки " + today();
    putFile("data/cases-added.js", addedText(), m)
      .then(function () { return putFile("data/cases-patch.js", patchText(), m); })
      .then(function () { msg("опубликовано. Pages обновится в течение минуты", false); })
      .catch(function (e) { msg("ошибка: " + e.message, true); });
  });

  $("gh-dl").addEventListener("click", function () {
    [["cases-added.js", addedText()], ["cases-patch.js", patchText()]].forEach(function (f) {
      var a = document.createElement("a");
      a.href = URL.createObjectURL(new Blob([f[1]], { type: "text/javascript;charset=utf-8" }));
      a.download = f[0];
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
    });
    msg("файлы скачаны — замените их в data/ через сайт GitHub", false);
  });

  var c = ghCfg();
  $("gh-owner").value = c.owner || "";
  $("gh-repo").value = c.repo || "";
  $("gh-branch").value = c.branch || "main";
  $("gh-token").value = c.token || "";
})();
