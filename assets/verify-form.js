(function () {
  "use strict";

  var R = window.Registry;
  var docs = window.REGISTRY_DOCS || {};
  var form = document.getElementById("verify-form");
  var input = document.getElementById("doc");
  var out = document.getElementById("verify-result");
  var params = new URLSearchParams(location.search);

  function esc(s) {
    return String(s).replace(/[&<>"]/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c];
    });
  }

  function normalize(raw) {
    var s = String(raw || "").trim().toUpperCase().replace(/\s+/g, "");
    var m = s.match(/^(\d{6})$/);
    if (m) return "ГР-2026-" + m[1];
    m = s.match(/^ГР-(\d{6})$/);
    if (m) return "ГР-2026-" + m[1];
    return s;
  }

  function caseLink(no) {
    return '<a class="sec-link" href="../case/?no=' + encodeURIComponent(no) + '">открыть дело ' + esc(no) + "</a>";
  }

  function show(d) {
    out.innerHTML =
      '<div class="result ok">' +
        "<h3>Документ подлинный</h3>" +
        "<dl>" +
          "<dt>номер документа</dt><dd>" + esc(d.no) + "</dd>" +
          "<dt>дело</dt><dd>" + esc(d.caseNo) + "</dd>" +
          "<dt>дата выдачи</dt><dd>" + R.date(d.date) + "</dd>" +
          "<dt>статус</dt><dd>" + esc(d.status) + "</dd>" +
        "</dl>" +
        '<p style="margin-top:18px">' + caseLink(d.caseNo) + "</p>" +
      "</div>";
  }

  function bad(text) {
    out.innerHTML =
      '<div class="result bad">' +
        "<h3>Документ не найден</h3>" +
        "<p>" + esc(text) + "</p>" +
        '<p style="margin-top:10px">Проверьте номер или напишите оператору — он подтвердит выдачу вручную.</p>' +
        '<p style="margin-top:14px"><a class="btn line" href="' + R.whatsapp("", "Проверяю документ, номер не находится в реестре.") + '" target="_blank" rel="noopener">написать оператору</a></p>' +
      "</div>";
  }

  function check(raw) {
    var s = normalize(raw);
    if (!s) {
      bad("Введите номер документа или дела.");
      return;
    }

    if (docs[s]) {
      var v = docs[s];
      show({ no: s, caseNo: v[0], date: v[1], status: v[2] });
      return;
    }

    if (/^KZ-/i.test(s)) {
      out.innerHTML = '<div class="result">Проверяем дело…</div>';
      R.loadAll().then(function (data) {
        var c = data.filter(function (x) { return x.n.toUpperCase() === s; })[0];
        if (!c) return bad("Дело " + s + " в реестре не найдено.");
        var d = R.docFor(c.n);
        if (!d) return bad("По делу " + c.n + " документ ещё не сформирован. Статус дела: " + c.st + ".");
        show(d);
      }).catch(function () {
        bad("Реестр не загрузился. Обновите страницу.");
      });
      return;
    }

    bad("Номер " + s + " не найден в реестре документов.");
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    check(input.value);
  });

  var pre = params.get("doc") || params.get("no");
  if (pre) {
    input.value = pre;
    check(pre);
  }
})();
