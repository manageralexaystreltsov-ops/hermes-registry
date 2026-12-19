(function () {
  "use strict";

  var R = window.Registry;
  var cfg = R.cfg;
  var PAGE = 20;

  var all = [];
  var list = [];
  var page = 1;
  var query = "";
  var timer = null;

  var rowsEl = document.getElementById("rows");
  var pagerEl = document.getElementById("pager");
  var emptyEl = document.getElementById("empty");
  var foundEl = document.getElementById("found");
  var input = document.getElementById("q");

  var dlg = document.getElementById("gate");
  var form = document.getElementById("gate-form");
  var codeInput = document.getElementById("code");
  var errEl = document.getElementById("gate-err");
  var gateCase = document.getElementById("gate-case");
  var gateWa = document.getElementById("gate-wa");
  var current = null;

  function drawStats() {
    var s = window.REGISTRY_STATS || {};
    var nodes = document.querySelectorAll("[data-stat]");
    Array.prototype.forEach.call(nodes, function (el) {
      var target = s[el.getAttribute("data-stat")];
      if (target == null) { el.textContent = "—"; return; }
      if (el.getAttribute("data-format") === "money") el.textContent = R.money(target);
      else el.textContent = R.group(Math.round(target));
    });
  }

  var HC_STAGE = {
    "Проверка адреса": 1,
    "Запрос в банк": 2,
    "Пакет документов": 3,
    "Согласование выплаты": 4,
    "Выплачено": 5,
    "Закрыто": 5
  };
  var HC_NOTE = {
    "Проверка адреса": "сверяем адрес регистрации и отделение банка",
    "Запрос в банк": "банк подтверждает платёж и остаток по счёту",
    "Пакет документов": "пакет документов передан в банк-партнёр",
    "Согласование выплаты": "сумма согласована, ждём зачисления",
    "Выплачено": "сумма зачислена на счёт клиента",
    "Закрыто": "дело закрыто, претензий нет"
  };

  function drawHero() {
    function open(x) { return x.st !== "Выплачено" && x.st !== "Закрыто"; }
    var pool = (window.REGISTRY_ADDED || []).filter(function (x) {
      return open(x) && x.a <= 20000000;
    });
    if (!pool.length) pool = (window.REGISTRY_LIVE || []).filter(open);
    if (!pool.length) return;
    var top = pool.reduce(function (a, b) { return b.a > a.a ? b : a; }, pool[0]);

    var no = document.getElementById("hc-no");
    if (!no) return;
    no.textContent = top.n;
    document.getElementById("hc-name").textContent = top.s + " · " + top.c;
    document.getElementById("hc-sum").textContent = R.exact(top.a);
    document.getElementById("hc-cap").textContent =
      top.x + " → " + top.p + " · " + R.month(top.y);

    var idx = HC_STAGE[top.st] == null ? 0 : HC_STAGE[top.st];
    document.querySelector("#hc-bar i").style.width = (idx * 20) + "%";

    var stages = document.querySelectorAll("#hc-stages span");
    Array.prototype.forEach.call(stages, function (el, i) {
      if (i < idx) el.className = "done";
      else el.className = "";
    });

    document.getElementById("hc-pay").innerHTML = "<i></i> " + esc(HC_NOTE[top.st] || "дело в работе");
  }

  function drawTicker() {
    var box = document.getElementById("ticker");
    if (!box) return;
    var items = (window.REGISTRY_PAYOUTS || {}).items || [];
    if (!items.length) return;
    var seen = {};
    var picks = [];
    items.forEach(function (p) {
      var k = p.s + "|" + p.c;
      if (seen[k] || picks.length >= 28) return;
      seen[k] = 1;
      picks.push(p);
    });
    if (picks.length < 2) return;
    var half = Math.ceil(picks.length / 2);
    function render(p) {
      return '<span class="ticker-item"><b>' + esc(p.s) + "</b><em>·</em>" +
        esc(p.c) + "<em>·</em><b>" + R.exact(p.a) + "</b><em>·</em>" +
        R.date(p.d) + "</span>";
    }
    box.innerHTML = picks.slice(0, half).map(render).join("") + picks.slice(half).map(render).join("");
    requestAnimationFrame(function () {
      var w = 0;
      for (var i = 0; i < half && i < box.children.length; i++) {
        w += box.children[i].getBoundingClientRect().width;
      }
      if (w > 0) box.style.setProperty("--shift", w + "px");
    });
  }

  function esc(s) {
    return String(s).replace(/[&<>"]/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c];
    });
  }

  function drawNews() {
    var box = document.getElementById("news-grid");
    if (!box) return;
    var list = (window.NEWS || []).slice(0, 4);
    box.innerHTML = list.map(function (a) {
      return '<a class="news-card reveal" href="news/?a=' + encodeURIComponent(a.slug) + '">' +
        '<div class="ph"><img src="' + a.img + '" alt="" loading="lazy"></div>' +
        '<div class="body">' +
        '<div class="news-meta"><span class="tag">' + esc(a.tag) + "</span><span>" + R.date(a.date) + "</span></div>" +
        "<h3>" + esc(a.title) + "</h3>" +
        "<p>" + esc(a.lead) + "</p>" +
        '<span class="more">читать</span>' +
        "</div></a>";
    }).join("");
    observe();
  }

  var io = null;
  function observe() {
    var nodes = document.querySelectorAll(".reveal:not(.in)");
    if (!("IntersectionObserver" in window)) {
      Array.prototype.forEach.call(nodes, function (n) { n.classList.add("in"); });
      return;
    }
    if (!io) {
      io = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          if (e.isIntersecting) {
            e.target.classList.add("in");
            io.unobserve(e.target);
          }
        });
      }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    }
    Array.prototype.forEach.call(nodes, function (n) { io.observe(n); });
  }

  function startToast() {
    var box = document.getElementById("toast");
    var text = document.getElementById("toast-text");
    if (!box || !text) return;
    var items = (window.REGISTRY_PAYOUTS || {}).items || [];
    if (!items.length) return;
    function beat() {
      var p = items[Math.floor(Math.random() * Math.min(items.length, 20))];
      text.innerHTML = "только что выплачено<br><b>" + esc(p.s) + " · " + esc(p.c) + " · " + R.exact(p.a) + "</b>";
      box.classList.add("on");
      setTimeout(function () { box.classList.remove("on"); }, 6500);
      setTimeout(beat, 18000);
    }
    setTimeout(beat, 8000);
  }

  function cell(cls, text) {
    var el = document.createElement("span");
    el.className = cls;
    el.textContent = text;
    return el;
  }

  function drawRows() {
    var pages = Math.max(1, Math.ceil(list.length / PAGE));
    if (page > pages) page = pages;

    rowsEl.innerHTML = "";
    var slice = list.slice((page - 1) * PAGE, page * PAGE);

    slice.forEach(function (r) {
      var a = document.createElement("a");
      a.className = "row";
      a.href = "case/?no=" + encodeURIComponent(r.n);

      var st = cell("status " + R.statusClass(r.st), r.st);
      st.insertBefore(document.createElement("i"), st.firstChild);

      a.appendChild(cell("no", r.n));
      a.appendChild(cell("who", r.s));
      a.appendChild(cell("city", r.c));
      a.appendChild(cell("sum", R.exact(r.a)));
      a.appendChild(st);
      a.appendChild(cell("date", R.date(r.d)));

      a.addEventListener("click", function (e) {
        if (!R.hasAccess(r.n)) {
          e.preventDefault();
          openGate(r);
        }
      });
      rowsEl.appendChild(a);
    });

    emptyEl.hidden = slice.length > 0;
    if (!slice.length) {
      emptyEl.textContent = query
        ? "По запросу «" + query.trim() + "» ничего нет. Проверьте номер дела или фамилию."
        : "Реестр пуст.";
    }

    foundEl.textContent = query
      ? "найдено: " + list.length
      : "страница " + page + " из " + pages;

    drawPager(pages);
  }

  function drawPager(pages) {
    pagerEl.innerHTML = "";
    if (pages <= 1) return;

    function add(label, target, opts) {
      opts = opts || {};
      var b = document.createElement("button");
      b.type = "button";
      b.textContent = label;
      if (opts.current) b.setAttribute("aria-current", "page");
      if (opts.disabled) b.disabled = true;
      if (!opts.disabled && !opts.current) {
        b.addEventListener("click", function () { go(target); });
      }
      pagerEl.appendChild(b);
    }

    function gap() {
      var s = document.createElement("span");
      s.className = "gap";
      s.textContent = "…";
      pagerEl.appendChild(s);
    }

    add("\u2190", page - 1, { disabled: page === 1 });

    var nums = [1];
    for (var i = page - 2; i <= page + 2; i++) {
      if (i > 1 && i < pages) nums.push(i);
    }
    nums.push(pages);

    var uniq = nums.filter(function (v, idx) { return nums.indexOf(v) === idx; }).sort(function (a, b) { return a - b; });

    var prev = 0;
    uniq.forEach(function (p) {
      if (p - prev > 1) gap();
      add(String(p), p, { current: p === page });
      prev = p;
    });

    add("\u2192", page + 1, { disabled: page === pages });
  }

  function go(p) {
    page = p;
    drawRows();
    var top = document.getElementById("registry").getBoundingClientRect().top + window.scrollY - 80;
    window.scrollTo({ top: top, behavior: "smooth" });
  }

  function matches(r, q) {
    var raw = q.trim().toLowerCase();
    if (!raw) return true;
    var word = raw.split(/\s+/)[0];
    var solid = raw.replace(/[\s-]/g, "");

    if (r.n.toLowerCase().replace(/[\s-]/g, "").indexOf(solid) >= 0) return true;

    var hay = (r.s + " " + r.c + " " + r.x + " " + r.p).toLowerCase();
    return hay.indexOf(word) >= 0;
  }

  function applyQuery() {
    var q = query;
    if (!q.trim()) {
      list = all;
      page = 1;
      drawRows();
      return;
    }
    R.loadAll().then(function (data) {
      all = data;
      list = data.filter(function (r) { return matches(r, q); });
      page = 1;
      drawRows();
    });
  }

  function openGate(r) {
    current = r;
    gateCase.textContent = r.n + " · " + r.s + " · " + r.c + " · " + R.exact(r.a);
    gateWa.href = R.whatsapp(r.n, "Здравствуйте! Не знаю код доступа к делу " + r.n + " (" + r.s + ").");
    gateWa.target = "_blank";
    gateWa.rel = "noopener";
    codeInput.value = "";
    errEl.hidden = true;
    dlg.showModal();
    setTimeout(function () { codeInput.focus(); }, 30);
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var wait = R.blocked(current.n);
    if (wait) {
      errEl.textContent = "слишком много попыток, подождите " + (wait >= 60000 ? Math.ceil(wait / 60000) + " мин" : Math.ceil(wait / 1000) + " сек");
      errEl.hidden = false;
      return;
    }
    var code = codeInput.value.replace(/\D/g, "");
    if (code.length !== 4) {
      errEl.textContent = "код состоит из 4 цифр";
      errEl.hidden = false;
      return;
    }
    if (codeHash(current.n, code) === current.h) {
      R.reset(current.n);
      R.grant(current.n);
      location.href = "case/?no=" + encodeURIComponent(current.n);
    } else {
      var res = R.fail(current.n);
      if (res.blocked) {
        errEl.textContent = "попытки закончились, подождите " + (res.blocked >= 60000 ? Math.ceil(res.blocked / 60000) + " мин" : Math.ceil(res.blocked / 1000) + " сек");
      } else {
        errEl.textContent = "неверный код, осталось " + res.left + " попыток";
      }
      errEl.hidden = false;
      codeInput.select();
    }
  });

  codeInput.addEventListener("input", function () {
    codeInput.value = codeInput.value.replace(/\D/g, "").slice(0, 4);
  });

  dlg.querySelector(".x").addEventListener("click", function () { dlg.close(); });
  dlg.addEventListener("click", function (e) {
    if (e.target === dlg) dlg.close();
  });

  input.addEventListener("input", function () {
    query = input.value;
    clearTimeout(timer);
    timer = setTimeout(applyQuery, 160);
  });

  if (cfg) {
    var phone = document.getElementById("foot-phone");
    var mail = document.getElementById("foot-mail");
    if (phone) { phone.textContent = cfg.phone; phone.href = "tel:" + cfg.phone.replace(/[^\d+]/g, ""); }
    if (mail) { mail.textContent = cfg.email; mail.href = "mailto:" + cfg.email; }
    ["top-wa", "cta-wa", "foot-wa", "reg-wa"].forEach(function (id) {
      var a = document.getElementById(id);
      if (a) { a.href = R.whatsapp(""); a.target = "_blank"; a.rel = "noopener"; }
    });
  }

  drawStats();
  drawHero();
  drawTicker();
  drawNews();
  observe();
  startToast();

  R.loadAll()
    .then(function (data) {
      all = data;
      list = data;
      drawRows();
    })
    .catch(function () {
      rowsEl.innerHTML = "";
      emptyEl.hidden = false;
      emptyEl.textContent = "Реестр не загрузился. Обновите страницу.";
    });
})();
