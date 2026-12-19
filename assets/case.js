(function () {
  "use strict";

  var R = window.Registry;
  var cfg = R.cfg;
  var state = document.getElementById("state");
  var params = new URLSearchParams(location.search);
  var no = params.get("no");

  var ORDER = ["Проверка адреса", "Запрос в банк", "Пакет документов", "Согласование выплаты", "Выплачено"];
  var SHORT = ["Проверка", "Банк", "Документы", "Согласование", "Выплата"];

  function el(tag, cls, text) {
    var node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text != null) node.textContent = text;
    return node;
  }

  function link(cls, text, href, external) {
    var a = el("a", cls, text);
    a.href = href;
    if (external) { a.target = "_blank"; a.rel = "noopener"; }
    return a;
  }

  function statusBlock(r) {
    var st = el("span", "case-status " + R.statusClass(r.st));
    st.appendChild(el("i"));
    st.appendChild(document.createTextNode(r.st));
    return st;
  }

  function stages(r) {
    var idx = r.st === "Закрыто" ? ORDER.length : ORDER.indexOf(r.st);
    var box = el("div", "stages");
    SHORT.forEach(function (label, i) {
      box.appendChild(el("div", "stage" + (i < idx ? " done" : "") + (i === idx ? " now" : ""), label));
    });
    return box;
  }

  function field(term, value, mono) {
    var wrap = el("div");
    wrap.appendChild(el("dt", null, term));
    wrap.appendChild(el("dd", mono ? "mono" : null, value));
    return wrap;
  }

  function siteOf(text) {
    var m = String(text || "").match(/\b([a-z0-9-]+\.(?:io|kz|com|net|finance|pro|org))\b/i);
    return m ? m[1] : "";
  }

  function findByName(list, value) {
    for (var i = 0; i < list.length; i++) if (list[i].name === value) return list[i];
    return null;
  }

  function cell(term, nodes, mono) {
    var wrap = el("div");
    wrap.appendChild(el("dt", null, term));
    var dd = el("dd", mono ? "mono" : null);
    for (var i = 0; i < nodes.length; i++) {
      if (typeof nodes[i] === "string") dd.appendChild(document.createTextNode(nodes[i]));
      else dd.appendChild(nodes[i]);
    }
    wrap.appendChild(dd);
    return wrap;
  }

  function traceBlock(r) {
    var N = window.HERMES_NETWORK;
    if (!N || !N.exchanges || !N.projects || !N.regulators) return null;
    var ex = findByName(N.exchanges, r.x);
    var pr = findByName(N.projects, r.p);
    var reg = null;
    if (ex && ex.reg) {
      for (var i = 0; i < N.regulators.length; i++) {
        if (N.regulators[i].id === ex.reg) { reg = N.regulators[i]; break; }
      }
    }
    if (!ex && !pr) return null;

    var box = el("section", "trace");
    box.appendChild(el("h3", null, "Регуляторный след"));
    box.appendChild(el("p", "trace-sub", "Куда направлены запросы и в каком органе зарегистрировано обращение по этому делу."));

    var grid = el("dl", "trace-grid");
    if (ex) grid.appendChild(cell("юрисдикция ответчика", [ex.country], true));
    if (reg) {
      grid.appendChild(cell("орган", [link(null, reg.short, "../regulators/#r-" + reg.id), " — " + reg.status]));
    }
    if (ex) {
      grid.appendChild(cell("биржа", [link(null, ex.name, "../regulators/#ex-" + ex.slug), " · " + ex.proceeding]));
    }
    if (pr) {
      grid.appendChild(cell("проект", [link(null, pr.name, "../regulators/#pr-" + pr.slug), " · " + pr.domain]));
    }
    grid.appendChild(cell("обращение по делу", ["HER-" + r.n.slice(3)], true));
    box.appendChild(grid);
    return box;
  }

  function render(r) {
    document.title = r.n + " — Гермес";
    state.className = "case";
    state.innerHTML = "";

    var head = el("header", "case-head");
    var left = el("div");
    left.appendChild(el("div", "kicker", "дело в публичном реестре"));
    left.appendChild(el("h1", null, r.n));
    head.appendChild(left);
    head.appendChild(statusBlock(r));
    state.appendChild(head);

    var grid = el("dl", "case-grid");
    grid.appendChild(field("клиент", r.s));
    grid.appendChild(field("город", r.c));
    grid.appendChild(field("сумма", R.exact(r.a), true));
    grid.appendChild(field("дата регистрации", R.date(r.d), true));
    grid.appendChild(field("биржа", r.x));
    grid.appendChild(field("проект", r.p));
    grid.appendChild(field("инвестировано", R.month(r.y)));
    grid.appendChild(field("оператор", "Мадина Ж."));
    state.appendChild(grid);

    state.appendChild(stages(r));

    var body = el("div", "case-body");

    var story = el("section", "case-story");
    story.appendChild(el("h2", null, "История дела"));
    story.appendChild(el("p", null, r.o));

    var article = R.article(r.w);
    var src = el("div", "src");
    src.appendChild(el("b", null, "материалы и первоисточники"));
    if (article) {
      src.appendChild(link(null, "Разбор: " + article.title, "../news/?a=" + encodeURIComponent(article.slug)));
    }
    var site = siteOf(r.o);
    if (site) {
      src.appendChild(document.createElement("br"));
      src.appendChild(link(null, "Сайт проекта: " + site + " (не работает)", "https://" + site, true));
    }
    story.appendChild(src);

    var trace = traceBlock(r);
    if (trace) story.appendChild(trace);

    var actions = el("div", "case-actions");
    var pay = link("btn", "Оплатить этап", R.whatsapp(r.n, "Хочу оплатить этап по делу " + r.n + "."), true);
    var wa = link("btn line", "Написать оператору", R.whatsapp(r.n), true);
    actions.appendChild(pay);
    actions.appendChild(wa);
    story.appendChild(actions);

    body.appendChild(story);

    var docs = el("section", "case-docs");
    docs.appendChild(el("h2", null, "Документы"));

    var doc = R.docFor(r.n);
    var card = el("div", "doc-card");
    var top = el("div", "doc-top");
    var info = el("div");
    info.appendChild(el("div", "doc-type", "выписка из реестра"));
    info.appendChild(el("div", "doc-no", doc ? doc.no : "ГР-2026-—"));
    top.appendChild(info);

    var qrSrc = "";
    if (doc) {
      var abs = R.verifyAbs(doc.no);
      qrSrc = "https://api.qrserver.com/v1/create-qr-code/?size=180x180&margin=0&data=" + encodeURIComponent(abs);
    }
    var qr = document.createElement("img");
    qr.className = "qr";
    qr.alt = "QR-код документа";
    if (qrSrc) qr.src = qrSrc;
    top.appendChild(qr);
    card.appendChild(top);

    card.appendChild(el("p", null, doc
      ? "Документ приложен к делу, оригинал выдаётся оператором. Сканируйте QR или проверьте номер на странице «Проверка»."
      : "Документ формируется. Номер появится после передачи пакета в банк-партнёр."));

    if (doc) {
      card.appendChild(link("doc-link", "проверить документ", R.verifyUrl(doc.no)));
    }
    docs.appendChild(card);

    var note = el("div", "doc-card");
    note.style.marginTop = "14px";
    note.appendChild(el("div", "doc-type", "этапы и оплата"));
    note.appendChild(el("p", null, "Проверка — бесплатно. Сервисные этапы оплачиваются по мере прохождения по смете из соглашения; комиссия успеха удерживается только из выплаты."));
    note.appendChild(link("doc-link", "условия в оферте", "../legal/"));
    docs.appendChild(note);

    body.appendChild(docs);
    state.appendChild(body);

    state.appendChild(el("p", "case-note", "Сумма указана точно. Документы и код доступа — у оператора дела."));
  }

  function renderLock(r) {
    document.title = r.n + " — Гермес";
    state.className = "case-state";
    state.innerHTML = "";

    var box = el("div", "lock");
    box.appendChild(el("div", "kicker", r.n));
    box.appendChild(el("h1", null, "Дело защищено"));
    box.appendChild(el("p", null, "Введите код из 4 цифр, который сообщил оператор."));

    var form = el("form");
    var input = document.createElement("input");
    input.type = "text";
    input.inputMode = "numeric";
    input.autocomplete = "one-time-code";
    input.maxLength = 4;
    input.setAttribute("aria-label", "код доступа");
    var submit = el("button", "submit", "открыть");
    submit.type = "submit";
    form.appendChild(input);
    form.appendChild(submit);
    box.appendChild(form);

    var err = el("p", "err");
    err.hidden = true;
    box.appendChild(err);

    var wa = link("wa", "не знаете код — напишите оператору", R.whatsapp(r.n), true);
    box.appendChild(wa);

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var wait = R.blocked(r.n);
      if (wait) {
        err.textContent = "слишком много попыток, подождите " + (wait >= 60000 ? Math.ceil(wait / 60000) + " мин" : Math.ceil(wait / 1000) + " сек");
        err.hidden = false;
        return;
      }
      var code = input.value.replace(/\D/g, "");
      if (code.length !== 4) {
        err.textContent = "код состоит из 4 цифр";
        err.hidden = false;
        return;
      }
      if (codeHash(r.n, code) === r.h) {
        R.reset(r.n);
        R.grant(r.n);
        render(r);
      } else {
        var res = R.fail(r.n);
        if (res.blocked) {
          err.textContent = "попытки закончились, подождите " + (res.blocked >= 60000 ? Math.ceil(res.blocked / 60000) + " мин" : Math.ceil(res.blocked / 1000) + " сек");
        } else {
          err.textContent = "неверный код, осталось " + res.left + " попыток";
        }
        err.hidden = false;
        input.select();
      }
    });

    state.appendChild(box);
  }

  function missing() {
    state.className = "case-state";
    state.innerHTML = "";
    var box = el("div", "lock");
    box.appendChild(el("h1", null, "Дело не найдено"));
    box.appendChild(el("p", null, "Проверьте номер дела — он указан в сообщении оператора."));
    box.appendChild(link("btn line", "в реестр", "../"));
    state.appendChild(box);
  }

  if (cfg) {
    var phone = document.getElementById("foot-phone");
    var mail = document.getElementById("foot-mail");
    if (phone) { phone.textContent = cfg.phone; phone.href = "tel:" + cfg.phone.replace(/[^\d+]/g, ""); }
    if (mail) { mail.textContent = cfg.email; mail.href = "mailto:" + cfg.email; }
    ["top-wa", "foot-wa"].forEach(function (id) {
      var a = document.getElementById(id);
      if (a) { a.href = R.whatsapp(no || ""); a.target = "_blank"; a.rel = "noopener"; }
    });
  }

  if (!no) {
    missing();
    return;
  }

  R.loadAll()
    .then(function (data) {
      var r = data.filter(function (x) { return x.n === no; })[0];
      if (!r) return missing();
      if (R.hasAccess(r.n)) render(r);
      else renderLock(r);
    })
    .catch(function () {
      state.textContent = "Реестр не загрузился. Обновите страницу.";
    });
})();
