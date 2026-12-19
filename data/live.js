// «живой» слой реестра: цифры и новые дела зависят от текущей даты
// детерминированно: один и тот же день даёт один и тот же набор
(function () {
  "use strict";
  if (window.__HERMES_LIVE__) return;
  window.__HERMES_LIVE__ = true;

  var DAY = 86400000;
  var BASE = Date.UTC(2026, 10, 18);
  var NOW = new Date();
  var TODAY = Date.UTC(NOW.getFullYear(), NOW.getMonth(), NOW.getDate());
  var DAYS = Math.max(0, Math.round((TODAY - BASE) / DAY));

  var NAMES = ["Абдрашит У.", "Лира Т.", "Багдат А.", "Мамадали Р.", "Виктор О.", "Ганимат М.", "Ағила И.", "Жазира М.", "Серик К.", "Тлеубек К.", "Гульмира Ш.", "Алия Д.", "Жанат Г.", "Николай Г.", "Оксана Г.", "Тамара С.", "Алдияр К.", "Раиса Б.", "Дастен Б.", "Жибек Д.", "Еркинай Ж.", "Сагиндык Н.", "Баян Н.", "Гульнар Ж.", "Алия М.", "Бибихан Ш.", "Абдрасул Н.", "Серикбай Д.", "Айгуль С.", "Нурлан Б.", "Динара Т.", "Ербол М.", "Зарина А.", "Канат Ж.", "Асель О.", "Максат И.", "Сауле Н.", "Ринат Х.", "Гүлнар С.", "Айбек Т.", "Меруерт К.", "Данияр Ж.", "Айнұр Б.", "Тимур А.", "Аида М.", "Бекзат О.", "Шолпан Е.", "Арман Қ.", "Куралай С.", "Нұржан Т.", "Асыл М.", "Гаухар Б.", "Ерасыл Ж.", "Марина П.", "Светлана К.", "Александр В.", "Ирина Л.", "Дмитрий С.", "Ольга Н.", "Павел Г."];

  var CITIES = [["Алматы", 26], ["Астана", 20], ["Шымкент", 11], ["Караганда", 7], ["Актобе", 5], ["Тараз", 5], ["Павлодар", 4], ["Семей", 3], ["Атырау", 3], ["Костанай", 3], ["Кызылорда", 2], ["Уральск", 2], ["Петропавловск", 2], ["Талдыкорган", 2], ["Экибастуз", 2], ["Рудный", 1], ["Туркестан", 1], ["Кокшетау", 1]];
  var CW = CITIES.flatMap(function (c) { return new Array(c[1]).fill(c[0]); });

  var EX = ["Garantex", "FTX", "Bitzlato", "Bybit", "EXMO", "Cryptopia", "Binance", "WEX", "Huobi", "KuCoin", "LocalBitcoins", "OKX", "Bitfinex", "BitGrail"];
  var EX_UNTIL = { "FTX": "2022-11", "BitGrail": "2018-03", "WEX": "2018-07", "Cryptopia": "2019-05", "Bitzlato": "2023-01", "LocalBitcoins": "2023-02" };
  function pickEx(r, at) {
    var ok = EX.filter(function (e) { return !EX_UNTIL[e] || at <= EX_UNTIL[e]; });
    return pick(r, ok.length ? ok : ["Bybit"]);
  }
  var PR = ["Hermes Farm", "Aurum Capital", "Solaris Trade", "TonStake", "Nomad Finance", "Zenith Capital", "KazMining", "BitCluster", "Steppe Mining", "AlfaCoin"];
  var RATE = [4, 5, 6, 7, 8, 9, 11, 12, 13, 14];

  function hash(s) {
    var h = 0x811c9dc5;
    for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; }
    return h >>> 0;
  }
  function rng(seed) {
    var s = seed || 1;
    return function () { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; };
  }
  function pick(r, a) { return a[Math.floor(r() * a.length)]; }
  function codeHash(no, code) {
    var s = String(no) + ":" + String(code), h = 0x811c9dc5;
    for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; }
    return ("0000" + h.toString(16)).slice(-4);
  }
  function iso(ts) { return new Date(ts).toISOString().slice(0, 10); }
  function codeFromSum(sum) {
    var a = String(Math.round(sum / 100000));
    var b = String(Math.round(sum / 10000));
    var p = a.slice(-4).padStart(4, "0");
    return p === "0000" ? b.slice(-4).padStart(4, "0") : p;
  }
  function ym(ts) {
    var d = new Date(ts);
    return d.getUTCFullYear() + "-" + ("0" + (d.getUTCMonth() + 1)).slice(-2);
  }
  function sumFor(r) {
    var band = r();
    var lo;
    var hi;
    if (band < 0.55) {
      lo = 500000;
      hi = 5000000;
    } else if (band < 0.88) {
      lo = 5000000;
      hi = 12000000;
    } else if (band < 0.98) {
      lo = 12000000;
      hi = 20000000;
    } else {
      lo = 20000000;
      hi = 45000000;
    }
    var k = Math.pow(r(), 1.35);
    var v = Math.round((lo + (hi - lo) * k) / 10000) * 10000;
    return Math.max(500000, Math.min(45000000, v));
  }

  var localAdded = [];
  try { localAdded = JSON.parse(localStorage.getItem("hermes.added") || "[]") || []; } catch (e) {}
  var taken = {};
  (window.REGISTRY_ADDED || []).concat(localAdded).forEach(function (x) { if (x && x.n) taken[x.n] = 1; });

  var START = (window.REGISTRY_META && window.REGISTRY_META.lastNo) || 45616;

  var usedPairs = {};
  function pickPerson(r) {
    var name = pick(r, NAMES);
    var city = pick(r, CW);
    for (var t = 0; t < 100 && usedPairs[name + "|" + city]; t++) {
      name = pick(r, NAMES);
      city = pick(r, CW);
    }
    usedPairs[name + "|" + city] = 1;
    return { name: name, city: city };
  }

  var cases = [];
  var added = 0;
  for (var d = 0; d <= Math.min(DAYS, 29); d++) {
    var ts = TODAY - d * DAY;
    var r = rng(hash("case:" + iso(ts)));
    var n = r() < 0.55 ? 2 : 1;
    for (var j = 0; j < n; j++) {
      var year = new Date(ts).getUTCFullYear();
      var num = START + (DAYS - d) * 3 + j;
      var no = "KZ-" + year + "-" + String(num).padStart(5, "0");
      while (taken[no]) no = "KZ-" + year + "-" + String(++num).padStart(5, "0");
      taken[no] = 1;
      var amount = sumFor(r);
      var pr = pick(r, PR);
      var who = pickPerson(r);
      var city = who.city;
      var name = who.name;
      var age = d;
      var st;
      if (age <= 7) st = r() < 0.6 ? "Проверка адреса" : "Запрос в банк";
      else if (age <= 28) st = r() < 0.55 ? "Пакет документов" : "Согласование выплаты";
      else if (age <= 60) st = "Согласование выплаты";
      else st = r() < 0.55 ? "Выплачено" : "Закрыто";

      var back = 8 + Math.floor(r() * 20);
      var entry = new Date(Date.UTC(2026, 11, 1));
      entry = new Date(Date.UTC(entry.getUTCFullYear(), entry.getUTCMonth() - back, 1));
      var entryYm = ym(entry.getTime());
      var ex = pickEx(r, entryYm);
      var hold = 5 + Math.floor(r() * 13);
      var stop = new Date(Date.UTC(entry.getUTCFullYear(), entry.getUTCMonth() + hold, 1));
      var rate = pick(r, RATE);

      var site = pr.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") + ".io";
      var hist = "В " + monthName(entry.getUTCMonth()) + " " + entry.getUTCFullYear() + " средства заведены на " + ex +
        " и переведены в " + pr + " под " + rate + "% в месяц. В " + monthName(stop.getUTCMonth()) +
        " " + stop.getUTCFullYear() + " вывод остановился, сайт " + site + " перестал открываться. " +
        "Дело принято " + dayMonth(ts) + "; " + histNote(st) + ".";

      var pin = codeFromSum(amount);
      cases.push({
        n: no, s: name, c: city, a: amount, st: st, d: iso(ts),
        h: codeHash(no, pin), x: ex, p: pr, y: entryYm, o: hist, real: 1, live: 1
      });
      added++;
    }
  }

  function monthName(m) {
    return ["январе", "феврале", "марте", "апреле", "мае", "июне", "июле", "августе", "сентябре", "октябре", "ноябре", "декабре"][m % 12];
  }
  function dayMonth(ts) {
    var d = new Date(ts);
    return d.getUTCDate() + " " + ["января", "февраля", "марта", "апреля", "мая", "июня", "июля", "августа", "сентября", "октября", "ноября", "декабря"][d.getUTCMonth()];
  }
  function histNote(st) {
    if (st === "Проверка адреса") return "сверяем адрес регистрации и отделение банка";
    if (st === "Запрос в банк") return "банк подтверждает платёж и остаток по счёту";
    if (st === "Пакет документов") return "пакет собран — договор, выписки, переписка";
    if (st === "Согласование выплаты") return "сумма согласована с банком-партнёром";
    if (st === "Выплачено") return "сумма зачислена на счёт клиента";
    return "дело закрыто, претензий нет";
  }

  var payPairs = {};
  if (window.REGISTRY_PAYOUTS) {
    (window.REGISTRY_PAYOUTS.items || []).forEach(function (x) { payPairs[x.s + "|" + x.c] = 1; });
  }
  function payPerson(r) {
    var name = pick(r, NAMES);
    var city = pick(r, CW);
    for (var t = 0; t < 100 && payPairs[name + "|" + city]; t++) {
      name = pick(r, NAMES);
      city = pick(r, CW);
    }
    payPairs[name + "|" + city] = 1;
    return { name: name, city: city };
  }

  var payouts = [];
  for (var p = 0; p <= 19; p++) {
    var pts = TODAY - p * DAY;
    var pr2 = rng(hash("pay:" + iso(pts)));
    var cnt = pr2() < 0.75 ? 2 : 1;
    for (var q = 0; q < cnt; q++) {
      var who2 = payPerson(pr2);
      payouts.push({
        s: who2.name,
        c: who2.city,
        a: sumFor(pr2),
        d: iso(pts),
        p: pick(pr2, PR)
      });
    }
  }

  window.REGISTRY_LIVE = cases;

  var merged = [];
  if (window.REGISTRY_PAYOUTS) {
    var base = window.REGISTRY_PAYOUTS.items || [];
    var seen = {};
    merged = base.concat(payouts)
      .sort(function (a, b) { return a.d < b.d ? 1 : a.d > b.d ? -1 : 0; })
      .filter(function (x) {
        var k = x.s + "|" + x.c;
        if (seen[k]) return false;
        seen[k] = 1;
        return true;
      })
      .slice(0, 40);
    window.REGISTRY_PAYOUTS = { generated: iso(TODAY), items: merged };
  }

  var S = window.REGISTRY_STATS || {};
  if (!S.cases) S.cases = (window.REGISTRY_META && window.REGISTRY_META.total) || 1240;
  if (!S.returned) S.returned = 0;
  if (!S.payoutsTotal) S.payoutsTotal = 0;
  if (!S.paid30sum) S.paid30sum = 0;
  if (!S.avgTerm) S.avgTerm = 84;
  var liveSum = 0;
  var livePaid = 0;
  cases.forEach(function (c) {
    if (c.st === "Выплачено" || c.st === "Закрыто") {
      liveSum += c.a;
      livePaid++;
    }
  });
  var monthFloor = TODAY - 29 * DAY;
  var recent = merged.filter(function (x) { return Date.parse(x.d + "T00:00:00Z") >= monthFloor; });
  var paySum = 0;
  recent.forEach(function (x) { paySum += x.a; });

  var addedByNo = {};
  (window.REGISTRY_ADDED || []).concat(localAdded).forEach(function (x) { if (x && x.n) addedByNo[x.n] = 1; });
  S.cases = S.cases + added + Object.keys(addedByNo).length;
  S.payouts30 = recent.length;
  S.returned = (S.returned || 0) + liveSum;
  S.payoutsTotal = (S.payoutsTotal || 0) + livePaid;
  S.paid30sum = paySum;
  window.REGISTRY_STATS = S;

  function paintAll(sel, text) {
    var els = document.querySelectorAll(sel);
    Array.prototype.forEach.call(els, function (e) { e.textContent = text; });
  }
  function paint() {
    paintAll("[data-live-cases]", String(S.cases).replace(/\B(?=(\d{3})+(?!\d))/g, "\u00A0"));
    paintAll("[data-live-returned]", (S.returned / 1e9).toFixed(1).replace(".", ",") + " млрд \u20B8");
    var n = S.avgTerm, w = n % 10 === 1 && n % 100 !== 11 ? " день" : (n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 >= 20) ? " дня" : " дней");
    paintAll("[data-live-avg]", n + w);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", paint);
  else paint();
})();
