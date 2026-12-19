#!/usr/bin/env node
import { createRequire } from "node:module";
import { mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const codeHash = require("../assets/code-hash.js");
const phoneHash = require("../assets/code-hash.js").phoneHash;

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const DATA = join(ROOT, "data");

const CFG = {
  total: 1240,
  chunkSize: 500,
  seed: 20261218,
  firstNo: 43100,
  from: "2023-10-01",
  to: "2026-12-18",
  feed: 40,
  month: 30,
  payouts30: 38,
};

const DAY = 864e5;
const T0 = Date.parse(CFG.from + "T00:00:00Z");
const T1 = Date.parse(CFG.to + "T00:00:00Z");
const iso = (ms) => new Date(ms).toISOString().slice(0, 10);
const day = (s) => Date.parse(s + "T00:00:00Z");
const MON = ["января", "февраля", "марта", "апреля", "мая", "июня", "июля", "августа", "сентября", "октября", "ноября", "декабря"];
const MON_IN = ["январе", "феврале", "марте", "апреле", "мае", "июне", "июле", "августе", "сентябре", "октябре", "ноябре", "декабре"];
const human = (s) => `${Number(s.slice(8, 10))} ${MON[Number(s.slice(5, 7)) - 1]} ${s.slice(0, 4)}`;
const humanMonth = (s) => `${MON[Number(s.slice(5, 7)) - 1]} ${s.slice(0, 4)}`;
const humanMonthIn = (s) => `${MON_IN[Number(s.slice(5, 7)) - 1]} ${s.slice(0, 4)}`;
const monthAdd = (ym, k) => {
  const y = Number(ym.slice(0, 4));
  const m = Number(ym.slice(5, 7)) - 1 + k;
  return `${y + Math.floor(m / 12)}-${String((m % 12) + 1).padStart(2, "0")}`;
};
const monthsBetween = (a, b) => (Number(b.slice(0, 4)) - Number(a.slice(0, 4))) * 12 + Number(b.slice(5, 7)) - Number(a.slice(5, 7));

function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const rand = rng(CFG.seed);
const int = (a, b) => a + Math.floor(rand() * (b - a + 1));
const pick = (arr) => arr[Math.floor(rand() * arr.length)];

const SURNAMES = [
  "Абдрахманов", "Ахметов", "Алимжанов", "Асанов", "Байжанов", "Бекболатов",
  "Бекмуратов", "Бисенов", "Досмухамбетов", "Дуйсенов", "Ержанов", "Есимов",
  "Жакипов", "Жамалов", "Жангиров", "Жумабаев", "Жусупов", "Ибраев", "Идрисов",
  "Избасаров", "Исаев", "Кадыров", "Калиев", "Каримов", "Касымов", "Кенжебаев",
  "Кожанов", "Кудайбергенов", "Кулжанов", "Мажитов", "Мамбетов", "Муканов",
  "Муратов", "Нурланов", "Нурпеисов", "Омаров", "Оспанов", "Рахимов", "Сабитов",
  "Сагиндыков", "Садуакасов", "Сакенов", "Салимов", "Сапаров", "Сатыбалдиев",
  "Сеитов", "Сейткалиев", "Смагулов", "Сулейменов", "Султанов", "Тажибаев",
  "Темирбеков", "Тлеубаев", "Токтаров", "Тулегенов", "Турсынов", "Ускенбаев",
  "Хамитов", "Шаяхметов", "Юсупов", "Якупов",
];

const MALE = [
  "Айдар", "Алихан", "Арман", "Аслан", "Бауыржан", "Данияр", "Даурен", "Ержан",
  "Ерлан", "Ермек", "Жандос", "Кайрат", "Канат", "Максат", "Марат", "Нурлан",
  "Олжас", "Руслан", "Санжар", "Серик", "Талгат", "Тимур", "Толеген", "Шынгыс",
];

const FEMALE = [
  "Айгуль", "Айжан", "Алия", "Асель", "Асем", "Ботагоз", "Гульмира", "Гульнара",
  "Дана", "Динара", "Жанар", "Жанна", "Зарина", "Индира", "Камила", "Куралай",
  "Ляззат", "Мадина", "Меруерт", "Назерке", "Сауле", "Салтанат", "Улжан",
  "Шолпан", "Эльмира", "Светлана", "Ольга", "Ирина",
];

const PATRONYMIC = [
  "Аманжолович", "Бекзатович", "Даулетович", "Ерболатович", "Жасуланович",
  "Кайратович", "Муратович", "Нурланович", "Оразбаевич", "Сагатович",
  "Серикович", "Талгатович", "Темирханович", "Турсынбекович", "Шаймерденович",
];

const CITIES = [
  ["Алматы", 19], ["Астана", 15], ["Шымкент", 10], ["Караганда", 8],
  ["Актобе", 7], ["Тараз", 6], ["Павлодар", 5], ["Усть-Каменогорск", 5],
  ["Семей", 4], ["Атырау", 4], ["Костанай", 4], ["Кызылорда", 4],
  ["Уральск", 4], ["Петропавловск", 4], ["Актау", 3], ["Темиртау", 2],
  ["Туркестан", 2], ["Кокшетау", 2], ["Талдыкорган", 2], ["Экибастуз", 2],
  ["Рудный", 2], ["Жезказган", 2], ["Балхаш", 1], ["Кентау", 1],
];

const CITY_POOL = CITIES.flatMap(([city, weight]) => Array(weight).fill(city));
const usedPairs = new Set();

const EXCHANGES = [
  { n: "Garantex", s: "garantex-freeze" },
  { n: "WEX", s: "wex-liquidation" },
  { n: "FTX", s: "ftx-payments" },
  { n: "Bybit", s: "bybit-case" },
  { n: "Binance", s: "kak-vernut" },
  { n: "OKX", s: "kak-vernut" },
  { n: "Huobi", s: "kak-vernut" },
  { n: "KuCoin", s: "kak-vernut" },
  { n: "EXMO", s: "kak-vernut" },
  { n: "Bitzlato", s: "kak-vernut" },
  { n: "Cryptopia", s: "kak-vernut" },
  { n: "BitGrail", s: "kak-vernut" },
  { n: "Bitfinex", s: "kak-vernut" },
  { n: "LocalBitcoins", s: "kak-vernut" },
];

const PROJECTS = [
  { n: "Hermes Farm", site: "hermes-farm.io", s: "hermes-farm", lo: 8, hi: 16 },
  { n: "TonStake", site: "tonstake.pro", s: "tonstake", lo: 6, hi: 12 },
  { n: "Aurum Capital", site: "aurum-capital.kz", s: "kak-vernut", lo: 5, hi: 10 },
  { n: "KazMining", site: "kazmining.cloud", s: "kak-vernut", lo: 7, hi: 14 },
  { n: "BitCluster", site: "bitcluster.kz", s: "kak-vernut", lo: 6, hi: 11 },
  { n: "Solaris Trade", site: "solaris-trade.io", s: "kak-vernut", lo: 4, hi: 9 },
  { n: "Zenith Capital", site: "zenith-capital.pro", s: "kak-vernut", lo: 5, hi: 12 },
  { n: "Nomad Finance", site: "nomad-finance.kz", s: "kak-vernut", lo: 6, hi: 13 },
  { n: "Steppe Mining", site: "steppe-mining.com", s: "kak-vernut", lo: 7, hi: 15 },
  { n: "AlfaCoin", site: "alfacoin.exchange", s: "kak-vernut", lo: 5, hi: 11 },
];

const STATUS = {
  check: "Проверка адреса",
  bank: "Запрос в банк",
  docs: "Пакет документов",
  approve: "Согласование выплаты",
  paid: "Выплачено",
  closed: "Закрыто",
};
const STATUS_KEYS = Object.values(STATUS);

function statusFor(age) {
  const r = rand();
  if (age < 0.3) return r < 0.58 ? STATUS.paid : r < 0.78 ? STATUS.closed : r < 0.93 ? STATUS.approve : STATUS.docs;
  if (age < 0.62) {
    return r < 0.21 ? STATUS.paid : r < 0.46 ? STATUS.approve : r < 0.74 ? STATUS.docs : r < 0.92 ? STATUS.bank : STATUS.check;
  }
  return r < 0.35 ? STATUS.check : r < 0.67 ? STATUS.bank : r < 0.87 ? STATUS.docs : STATUS.approve;
}

let phoneSeq = 0;
function person() {
  const male = rand() < 0.55;
  const first = pick(male ? MALE : FEMALE);
  const surname = pick(SURNAMES);
  const patronymic = pick(PATRONYMIC) + (male ? "" : "а");
  const n = 1234567 + phoneSeq++;
  const phone = `+7 777 ${String(Math.floor(n / 10000)).padStart(3, "0")} ${String(Math.floor(n / 100) % 100).padStart(2, "0")} ${String(n % 100).padStart(2, "0")}`;
  return {
    fullName: `${surname} ${first} ${patronymic}`,
    name: `${surname} ${first[0]}.`,
    phone,
  };
}

function money(n) {
  if (n >= 1e9) return (n / 1e9).toFixed(2).replace(".", ",").replace(/,00$/, "") + " млрд ₸";
  if (n >= 1e6) return (n / 1e6).toFixed(1).replace(".", ",").replace(/,0$/, "") + " млн ₸";
  return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, " ") + " ₸";
}

function amount() {
  const r = rand();
  let lo;
  let hi;
  if (r < 0.55) {
    lo = 3e6;
    hi = 20e6;
  } else if (r < 0.85) {
    lo = 20e6;
    hi = 45e6;
  } else if (r < 0.97) {
    lo = 45e6;
    hi = 90e6;
  } else {
    lo = 90e6;
    hi = 250e6;
  }
  const k = Math.pow(rand(), 1.35);
  return Math.round(lo + (hi - lo) * k) + int(0, 9999);
}

function displayOf(a) {
  if (a >= 1e9) return Math.round(a / 1e7) * 1e7;
  if (a >= 1e8) return Math.round(a / 1e6) * 1e6;
  if (a >= 1e7) return Math.round(a / 1e5) * 1e5;
  return Math.round(a / 1e4) * 1e4;
}

function investedFrom(date) {
  const d = new Date(day(date));
  d.setUTCMonth(d.getUTCMonth() - int(7, 30));
  const s = d.toISOString().slice(0, 7);
  return s < "2022-01" ? "2022-01" : s;
}

function storyOf(c, ex, pr, rate) {
  const inv = c.invested.slice(0, 7);
  const span = monthsBetween(inv, c.date.slice(0, 7));
  const fail = monthAdd(inv, span > 4 ? int(3, span - 1) : 1);
  const sum = money(displayOf(c.amount));
  const head = `В ${humanMonthIn(inv)} средства заведены на ${ex.n} и переведены в ${pr.n} под ${rate}% в месяц. В ${humanMonthIn(fail)} вывод остановился, сайт ${pr.site} перестал открываться.`;

  if (c.status === STATUS.paid) {
    return `${head} Дело принято ${human(c.date)}; возврат прошёл ${human(c.payout)} двумя траншами, клиент получил ${sum} на счёт в Halyk Bank.`;
  }
  if (c.status === STATUS.closed) {
    return `${head} Дело принято ${human(c.date)}; возврат закрыто ${human(c.payout)}. Претензий у клиента нет, документы сданы в архив.`;
  }
  if (c.status === STATUS.approve) {
    return `${head} Дело принято ${human(c.date)}; сумма ${sum} согласована, транш подтверждён банком-партнёром, выплата в течение 5 рабочих дней.`;
  }
  if (c.status === STATUS.docs) {
    return `${head} Дело принято ${human(c.date)}; пакет документов собран — договор, выписки ${ex.n}, переписка с ${pr.n}. Передан в банк-партнёр.`;
  }
  if (c.status === STATUS.bank) {
    return `${head} Дело принято ${human(c.date)}; банк-эмитент подтверждает остаток по ${ex.n}, ждём ответ по запросу. Ориентир по сумме — ${sum}.`;
  }
  return `${head} Дело принято ${human(c.date)}; идёт проверка адреса и первичных документов. Ориентир по сумме — ${sum}.`;
}

function makeFake() {
  const age = Math.pow(rand(), 0.62);
  const date = iso(T0 + Math.round((T1 - T0) * age));
  let city;
  let p;
  for (let tries = 0; tries < 500; tries++) {
    city = pick(CITY_POOL);
    p = person();
    if (!usedPairs.has(p.name + "|" + city)) break;
  }
  usedPairs.add(p.name + "|" + city);
  const ex = pick(EXCHANGES);
  const pr = pick(PROJECTS);
  const exact = amount();
  let status = statusFor(age);
  let payout = null;
  if (status === STATUS.paid || status === STATUS.closed) {
    const term = Math.round(62 + 58 * Math.pow(rand(), 1.5));
    const at = day(date) + term * DAY;
    if (at <= T1) payout = iso(at);
    else status = STATUS.approve;
  }
  const c = {
    ...p,
    city,
    amount: exact,
    status,
    date,
    payout,
    note: "",
    real: 0,
    exchange: ex.n,
    project: pr.n,
    invested: investedFrom(date),
    article: ex.s !== "kak-vernut" && rand() < 0.5 ? ex.s : pr.s,
  };
  c.story = storyOf(c, ex, pr, int(pr.lo, pr.hi));
  return c;
}

function loadReal() {
  const raw = JSON.parse(readFileSync(join(ROOT, "tools", "real-cases.json"), "utf8"));
  const list = Array.isArray(raw) ? raw : raw.cases;
  return list.map((c) => {
    const ex = EXCHANGES.find((x) => x.n === c.exchange) || EXCHANGES[0];
    const pr = PROJECTS.find((x) => x.n === c.project) || PROJECTS[0];
    const base = {
      fullName: c.fullName,
      name: c.name || c.fullName.split(" ").slice(0, 1).join(" ") + " " + c.fullName.split(" ")[1][0] + ".",
      phone: c.phone,
      city: c.city,
      amount: c.amountExact,
      status: c.status,
      date: c.date,
      payout: c.payout || null,
      note: c.note || "",
      code: c.code ? String(c.code).padStart(4, "0") : null,
      real: 1,
      exchange: ex.n,
      project: pr.n,
      invested: c.invested || investedFrom(c.date),
      article: c.article || (ex.s !== "kak-vernut" ? ex.s : pr.s),
    };
    base.story = c.story || storyOf(base, ex, pr, int(pr.lo, pr.hi));
    return base;
  });
}

const real = loadReal();
for (const c of real) {
  if (!STATUS_KEYS.includes(c.status)) throw new Error("real-cases.json: неизвестный статус " + c.status);
  if (c.amount < 1e6) throw new Error("реальное дело меньше миллиона: " + c.no);
  usedPairs.add(c.name + "|" + c.city);
}

const cases = [...real];
while (cases.length < CFG.total) cases.push(makeFake());
if (cases.length > CFG.total) throw new Error(`реальных дел больше, чем total (${cases.length} > ${CFG.total})`);

cases.sort((a, b) => day(a.date) - day(b.date) || a.real - b.real);

const monthFloor = T1 - (CFG.month - 1) * DAY;

function tunePayouts(list, target) {
  let win = list.filter((c) => c.payout && day(c.payout) >= monthFloor);
  while (win.length > target) {
    const c = win.pop();
    c.payout = null;
    c.status = STATUS.approve;
    c.story = storyOf(c, EXCHANGES.find((x) => x.n === c.exchange), PROJECTS.find((x) => x.n === c.project), 9);
  }
  if (win.length >= target) return;

  const pool = list.filter(
    (c) => !c.payout && day(c.date) >= T1 - 90 * DAY && day(c.date) + 62 * DAY <= T1
  );
  for (let i = pool.length - 1; i > 0; i--) {
    const j = int(0, i);
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  for (const c of pool) {
    if (win.length >= target) break;
    const from = Math.max(day(c.date) + 62 * DAY, monthFloor);
    const at = from + Math.round(rand() * ((T1 - from) / DAY)) * DAY;
    c.payout = iso(at);
    c.status = STATUS.paid;
    c.story = storyOf(c, EXCHANGES.find((x) => x.n === c.exchange), PROJECTS.find((x) => x.n === c.project), 9);
    win.push(c);
  }
}

tunePayouts(cases, CFG.payouts30);

let counter = CFG.firstNo;
const usedPhones = new Set();
const usedDocs = new Set();
const docs = {};
const statusMap = {};

cases.forEach((c) => {
  counter += int(1, 3);
  c.no = `KZ-${c.date.slice(0, 4)}-${counter}`;
  const code = c.code || String(c.amount % 10000).padStart(4, "0");
  c.code = code;
  c.display = displayOf(c.amount);
  c.hash = codeHash(c.no, code);
  let doc;
  do {
    doc = `ГР-${c.date.slice(0, 4)}-${100000 + cases.indexOf(c) + int(0, 0)}`;
  } while (usedDocs.has(doc));
  usedDocs.add(doc);
  c.doc = doc;
  docs[doc] = [c.no, c.date, c.status];
  if (usedPhones.has(c.phone)) throw new Error("дубли телефонов: " + c.phone);
  usedPhones.add(c.phone);
  statusMap[phoneHash(c.phone)] = [c.no, c.status, c.date];
});
cases.sort((a, b) => day(b.date) - day(a.date) || b.no.localeCompare(a.no));

const publicRecords = cases.map((c) => ({
  n: c.no,
  s: c.name,
  c: c.city,
  a: c.display,
  st: c.status,
  d: c.date,
  h: c.hash,
  x: c.exchange,
  p: c.project,
  y: c.invested,
  o: c.story,
  w: c.article,
}));

const paid = cases.filter((c) => c.payout);
const payouts30 = paid.filter((c) => day(c.payout) >= monthFloor);
const avgTerm = paid.length
  ? Math.round(paid.reduce((s, c) => s + Math.round((day(c.payout) - day(c.date)) / DAY), 0) / paid.length)
  : 0;
const returned = paid.reduce((s, c) => s + c.display, 0);
const paid30sum = payouts30.reduce((s, c) => s + c.display, 0);

const stats = {
  cases: cases.length,
  payouts30: payouts30.length,
  avgTerm,
  payoutsTotal: paid.length,
  returned,
  paid30sum,
};

const feed = paid
  .sort((a, b) => day(b.payout) - day(a.payout) || b.no.localeCompare(a.no))
  .slice(0, CFG.feed)
  .map((c) => ({ s: c.name, c: c.city, a: c.display, d: c.payout, p: c.project }));

const admin = {
  generated: CFG.to,
  total: cases.length,
  real: real.length,
  cases: cases.map((c) => ({
    no: c.no,
    real: c.real,
    fullName: c.fullName,
    name: c.name,
    city: c.city,
    phone: c.phone,
    amount: c.amount,
    display: c.display,
    code: c.code,
    status: c.status,
    date: c.date,
    payout: c.payout,
    note: c.note,
    exchange: c.exchange,
    project: c.project,
    invested: c.invested,
    story: c.story,
    article: c.article,
    doc: c.doc,
  })),
};

const chunks = [];
for (let i = 0; i < publicRecords.length; i += CFG.chunkSize) {
  chunks.push(publicRecords.slice(i, i + CFG.chunkSize));
}

mkdirSync(DATA, { recursive: true });
for (const f of readdirSync(DATA)) {
  if (/^cases-\d+\.js$/.test(f)) rmSync(join(DATA, f));
}

const head = "// сгенерировано tools/gen-cases.mjs, руками не править\n";
chunks.forEach((chunk, i) => {
  const body =
    head +
    `(window.REGISTRY_CHUNKS||(window.REGISTRY_CHUNKS=[])).push({i:${i + 1},cases:` +
    JSON.stringify(chunk) +
    "});\n";
  writeFileSync(join(DATA, `cases-${i + 1}.js`), body);
});

writeFileSync(
  join(DATA, "manifest.js"),
  `${head}window.REGISTRY_META=${JSON.stringify({
    total: publicRecords.length,
    chunkSize: CFG.chunkSize,
    generated: CFG.to,
    lastNo: counter,
    chunks: chunks.map((c, i) => ({
      file: `cases-${i + 1}.js`,
      from: i * CFG.chunkSize + 1,
      to: i * CFG.chunkSize + c.length,
      count: c.length,
    })),
  })};\n`
);

writeFileSync(join(DATA, "stats.js"), `${head}window.REGISTRY_STATS=${JSON.stringify(stats)};\n`);
writeFileSync(
  join(DATA, "payouts.js"),
  `${head}window.REGISTRY_PAYOUTS=${JSON.stringify({ generated: CFG.to, items: feed })};\n`
);
writeFileSync(join(DATA, "docs.js"), `${head}window.REGISTRY_DOCS=${JSON.stringify(docs)};\n`);
writeFileSync(join(DATA, "status.js"), `${head}window.REGISTRY_STATUS=${JSON.stringify(statusMap)};\n`);
writeFileSync(join(DATA, "admin.json"), JSON.stringify(admin, null, 1) + "\n");

// --- проверки ---------------------------------------------------------------
const fail = (m) => {
  throw new Error("данные не сходятся: " + m);
};

if (chunks.flat().length !== CFG.total) fail("чанки не покрывают все дела");
if (new Set(publicRecords.map((r) => r.n)).size !== CFG.total) fail("дубли номеров дел");
if (Object.keys(docs).length !== CFG.total) fail("документы не покрывают дела");
if (Object.keys(statusMap).length !== CFG.total) fail("телефоны не покрывают дела");

for (const r of publicRecords) {
  const keys = Object.keys(r).sort().join(",");
  if (keys !== "a,c,d,h,n,o,p,s,st,w,x,y") fail("лишние поля в публичной записи " + r.n + ": " + keys);
  if (r.a % 10000 !== 0) fail("сумма не округлена: " + r.n);
  if (r.a < 1e6) fail("сумма меньше миллиона: " + r.n);
  if (r.a > 5e9) fail("сумма больше пяти миллиардов: " + r.n);
  if (r.s.split(" ").length !== 2) fail("в публичном имени больше двух слов: " + r.s);
  if (!STATUS_KEYS.includes(r.st)) fail("неизвестный статус: " + r.n);
  if (!/^[0-9a-f]{4}$/.test(r.h)) fail("битый хеш кода: " + r.n);
  if (!r.o || r.o.length < 80) fail("слишком короткая история: " + r.n);
  if (codeHash(r.n, admin.cases.find((c) => c.no === r.n).code) !== r.h) fail("хеш не сходится: " + r.n);
}

for (const c of admin.cases) {
  if (!/^\d{4}$/.test(c.code)) fail("код не из 4 цифр: " + c.no);
  if (c.status === STATUS.paid && !c.payout) fail("Выплачено без выплаты: " + c.no);
  if (c.payout && day(c.payout) > T1) fail("выплата в будущем: " + c.no);
  if (c.amount < 1e6) fail("точная сумма меньше миллиона: " + c.no);
  if (!c.real && c.amount >= 1e9) fail("сгенерированная сумма миллиард и выше: " + c.no);
}

const pairs = new Set();
for (const c of admin.cases) {
  const key = c.name + "|" + c.city;
  if (pairs.has(key)) fail("дубль пары имя+город: " + key);
  pairs.add(key);
}

const json = JSON.stringify(publicRecords);
for (const c of cases) {
  if (json.includes(c.phone)) fail("телефон в публичных данных: " + c.phone);
  if (json.includes(c.fullName)) fail("полное имя в публичных данных: " + c.fullName);
}

const byStatus = STATUS_KEYS.map((s) => `${s}: ${cases.filter((c) => c.status === s).length}`).join(", ");
console.log(`дел: ${cases.length} (реальных ${real.length}), чанков: ${chunks.length}`);
console.log(`статусы: ${byStatus}`);
console.log(`выплат всего: ${stats.payoutsTotal}, за ${CFG.month} дней: ${stats.payouts30}, средний срок: ${stats.avgTerm} дн.`);
console.log(`возвращено: ${money(returned)}, за месяц: ${money(paid30sum)}`);
console.log(`диапазон сумм: ${money(Math.min(...cases.map((c) => c.amount)))} — ${money(Math.max(...cases.map((c) => c.amount)))}`);
console.log(`лента выплат: ${feed.length}`);
