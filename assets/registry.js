(function () {
  "use strict";

  var BASE = document.documentElement.getAttribute("data-base") || "";
  var meta = window.REGISTRY_META || { chunks: [], total: 0 };
  var cfg = window.HERMES || {};
  var pending = {};

  function localJSON(k, dflt) {
    try {
      var v = JSON.parse(localStorage.getItem(k) || "null");
      return v == null ? dflt : v;
    } catch (e) {
      return dflt;
    }
  }

  function addedCases() {
    var base = window.REGISTRY_ADDED || [];
    var loc = localJSON("hermes.added", []);
    if (!loc.length) return base;
    var by = {};
    base.forEach(function (x) { if (x && x.n) by[x.n] = x; });
    loc.forEach(function (x) {
      if (!x || !x.n) return;
      var p = by[x.n];
      if (!p || (x.u || 0) >= (p.u || 0)) by[x.n] = x;
    });
    return Object.keys(by).map(function (k) { return by[k]; });
  }

  function mergedPatch() {
    var file = window.REGISTRY_PATCH || {};
    var loc = localJSON("hermes.patch", {});
    var out = {}, k;
    for (k in file) if (Object.prototype.hasOwnProperty.call(file, k)) out[k] = file[k];
    for (k in loc) {
      if (!Object.prototype.hasOwnProperty.call(loc, k)) continue;
      var p = out[k];
      if (!p || (loc[k].u || 0) >= (p.u || 0)) out[k] = loc[k];
    }
    return out;
  }

  function cases() {
    var all = [];
    all = all.concat(addedCases());
    all = all.concat(window.REGISTRY_LIVE || []);
    (window.REGISTRY_CHUNKS || [])
      .slice()
      .sort(function (a, b) { return a.i - b.i; })
      .forEach(function (ch) { all = all.concat(ch.cases); });
    var P = mergedPatch();
    all = all.map(function (x) {
      return P[x.n] ? Object.assign({}, x, P[x.n]) : x;
    });
    all.sort(function (a, b) {
      if (a.d !== b.d) return a.d < b.d ? 1 : -1;
      return (b.real ? 1 : 0) - (a.real ? 1 : 0);
    });
    return all;
  }

  function loadChunk(file) {
    if (pending[file]) return pending[file];
    pending[file] = new Promise(function (resolve, reject) {
      var el = document.createElement("script");
      el.src = BASE + "data/" + file;
      el.onload = function () { resolve(); };
      el.onerror = function () {
        pending[file] = null;
        reject(new Error("не удалось загрузить " + file));
      };
      document.head.appendChild(el);
    });
    return pending[file];
  }

  function ensure(n) {
    var need = [];
    var count = 0;
    for (var i = 0; i < meta.chunks.length && count < n; i++) {
      need.push(meta.chunks[i].file);
      count += meta.chunks[i].count || 0;
    }
    return Promise.all(need.map(loadChunk)).then(cases);
  }

  function loadAll() { return ensure(meta.total); }

  function trim(v) {
    var s = v.toFixed(2).replace(/0+$/, "").replace(/\.$/, "");
    return s.replace(".", ",");
  }

  function money(n) {
    if (n == null) return "—";
    if (n >= 1e9) return trim(n / 1e9) + " млрд \u20B8";
    if (n >= 1e6) return trim(n / 1e6) + " млн \u20B8";
    if (n >= 1e3) return String(Math.round(n / 1e3)).replace(/\B(?=(\d{3})+(?!\d))/g, " ") + " тыс. \u20B8";
    return n + " \u20B8";
  }

  function group(n) {
    return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, "\u00A0");
  }

  function exact(n) {
    if (n == null) return "—";
    return group(Math.round(n)) + " \u20B8";
  }

  function date(iso) {
    if (!iso) return "—";
    return iso.split("-").reverse().join(".");
  }

  function longDate(iso) {
    if (!iso) return "—";
    var M = ["января", "февраля", "марта", "апреля", "мая", "июня", "июля", "августа", "сентября", "октября", "ноября", "декабря"];
    var p = iso.split("-");
    return +p[2] + " " + M[+p[1] - 1] + " " + p[0];
  }

  function month(ym) {
    if (!ym) return "—";
    var M = ["январь", "февраль", "март", "апрель", "май", "июнь", "июль", "август", "сентябрь", "октябрь", "ноябрь", "декабрь"];
    var p = ym.split("-");
    return M[+p[1] - 1] + " " + p[0];
  }

  var CLASS = {
    "Проверка адреса": "s-new",
    "Запрос в банк": "s-new",
    "Пакет документов": "s-mid",
    "Согласование выплаты": "s-mid",
    "Выплачено": "s-paid",
    "Закрыто": "s-closed"
  };

  function statusClass(st) { return CLASS[st] || "s-new"; }

  var TTL = 30 * 24 * 60 * 60 * 1000;
  var TRY_KEY = "rc.try.";

  function key(no) { return "rc.acc." + no; }

  function hasAccess(no) {
    try {
      var v = JSON.parse(localStorage.getItem(key(no)) || "null");
      return !!v && v.t > Date.now();
    } catch (e) {
      return false;
    }
  }

  function grant(no) {
    try {
      localStorage.setItem(key(no), JSON.stringify({ t: Date.now() + TTL }));
    } catch (e) {}
  }

  function tryState(no) {
    var v = localJSON(TRY_KEY + no, null);
    return v && typeof v === "object" ? v : { f: 0, u: 0 };
  }

  function blocked(no) {
    var s = tryState(no);
    return Math.max(0, (s.u || 0) - Date.now());
  }

  function triesLeft(no) {
    if (blocked(no)) return 0;
    var s = tryState(no);
    return 5 - ((s.f || 0) % 5);
  }

  function fail(no) {
    var s = tryState(no);
    var now = Date.now();
    if (s.u && s.u <= now) s.u = 0;
    s.f = (s.f || 0) + 1;
    if (s.f % 5 === 0) {
      var step = Math.floor(s.f / 5) - 1;
      s.u = now + Math.min(86400, 60 * Math.pow(5, step)) * 1000;
    }
    try { localStorage.setItem(TRY_KEY + no, JSON.stringify(s)); } catch (e) {}
    return { left: s.f % 5 === 0 ? 0 : 5 - (s.f % 5), blocked: blocked(no) };
  }

  function reset(no) {
    try { localStorage.removeItem(TRY_KEY + no); } catch (e) {}
  }

  function telegram(no, msg) {
    var text = msg || (no
      ? "Здравствуйте! Пишу по делу " + no + "."
      : "Здравствуйте! Пишу по реестру «Гермес».");
    return "https://t.me/" + (cfg.tg || "") + (text ? "?text=" + encodeURIComponent(text) : "");
  }

  function whatsapp(no, msg) {
    return telegram(no, msg);
  }

  function tgEscape(s) {
    return String(s == null ? "" : s).replace(/[&<>]/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c];
    });
  }

  function sendTelegram(text, chatOverride) {
    var token = cfg.tgToken;
    var chat = chatOverride || cfg.tgChat;
    if (!token || !chat) return Promise.reject(new Error("telegram не настроен"));
    var body = new URLSearchParams({
      chat_id: chat,
      text: text,
      parse_mode: "HTML",
      disable_web_page_preview: "true"
    });
    var ctrl = typeof AbortController !== "undefined" ? new AbortController() : null;
    var timer = ctrl ? setTimeout(function () { ctrl.abort(); }, 12000) : null;
    return fetch("https://api.telegram.org/bot" + token + "/sendMessage", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded;charset=UTF-8" },
      body: body.toString(),
      signal: ctrl ? ctrl.signal : undefined
    }).then(function (res) {
      return res.json();
    }).then(function (json) {
      if (!json.ok) throw new Error(json.description || "ошибка Telegram");
      return json.result;
    }).catch(function (err) {
      throw new Error(err && err.name === "AbortError" ? "Telegram не ответил за 12 секунд" : (err.message || "сеть недоступна"));
    }).then(function (result) {
      if (timer) clearTimeout(timer);
      return result;
    }, function (err) {
      if (timer) clearTimeout(timer);
      throw err;
    });
  }

  function article(slug) {
    var list = window.NEWS || [];
    for (var i = 0; i < list.length; i++) if (list[i].slug === slug) return list[i];
    return null;
  }

  function docFor(no) {
    var map = window.REGISTRY_DOCS || {};
    for (var k in map) {
      if (Object.prototype.hasOwnProperty.call(map, k) && map[k][0] === no) {
        return { no: k, caseNo: map[k][0], date: map[k][1], status: map[k][2] };
      }
    }
    return null;
  }

  function verifyUrl(docNo) {
    return BASE + "verify/?doc=" + encodeURIComponent(docNo);
  }

  function verifyAbs(docNo) {
    var path = "verify/?doc=" + encodeURIComponent(docNo);
    if (cfg.site) return "https://" + cfg.site + "/" + path;
    return new URL(verifyUrl(docNo), location.href).href;
  }

  window.Registry = {
    base: BASE,
    meta: meta,
    cfg: cfg,
    cases: cases,
    ensure: ensure,
    loadAll: loadAll,
    money: money,
    exact: exact,
    group: group,
    date: date,
    longDate: longDate,
    month: month,
    statusClass: statusClass,
    hasAccess: hasAccess,
    grant: grant,
    blocked: blocked,
    triesLeft: triesLeft,
    fail: fail,
    reset: reset,
    telegram: telegram,
    whatsapp: whatsapp,
    tgEscape: tgEscape,
    sendTelegram: sendTelegram,
    article: article,
    docFor: docFor,
    verifyUrl: verifyUrl,
    verifyAbs: verifyAbs
  };
})();
