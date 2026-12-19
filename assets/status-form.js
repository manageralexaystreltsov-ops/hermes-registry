(function () {
  "use strict";

  var R = window.Registry;
  var map = window.REGISTRY_STATUS || {};
  var form = document.getElementById("status-form");
  var phoneEl = document.getElementById("phone");
  var out = document.getElementById("status-result");
  var applyBox = document.getElementById("apply-box");
  var applyForm = document.getElementById("apply-form");
  var nameEl = document.getElementById("name");
  var exchEl = document.getElementById("exchange");
  var sumEl = document.getElementById("sum");

  function esc(s) {
    return String(s).replace(/[&<>"]/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c];
    });
  }

  function digits(raw) {
    var d = String(raw || "").replace(/\D/g, "");
    if (d.length === 11 && d.charAt(0) === "8") d = "7" + d.slice(1);
    if (d.length === 10) d = "7" + d;
    return d;
  }

  function pretty(d) {
    if (d.length !== 11) return d;
    return "+" + d.charAt(0) + " " + d.slice(1, 4) + " " + d.slice(4, 7) + " " + d.slice(7, 9) + " " + d.slice(9);
  }

  function reqKey(d) { return "rc.req." + d; }

  function readReq(d) {
    try {
      return JSON.parse(localStorage.getItem(reqKey(d)) || "null");
    } catch (e) {
      return null;
    }
  }

  function saveReq(d, v) {
    try { localStorage.setItem(reqKey(d), JSON.stringify(v)); } catch (e) {}
  }

  function showCase(no, status, date, fresh) {
    out.innerHTML =
      '<div class="result ok">' +
        "<h3>" + (fresh ? "Заявка принята" : "Дело найдено") + "</h3>" +
        "<dl>" +
          "<dt>номер дела</dt><dd>" + esc(no) + "</dd>" +
          "<dt>статус</dt><dd>" + esc(status) + "</dd>" +
          "<dt>дата</dt><dd>" + R.date(date) + "</dd>" +
        "</dl>" +
        '<p style="margin-top:16px">' +
          (fresh
            ? "Код из четырёх цифр придёт на " + esc(pretty(digits(phoneEl.value))) + " в течение часа. Дело уже в реестре — ищите по номеру."
            : "Код доступа — в сообщении оператора по этому делу.") +
        "</p>" +
        '<p style="margin-top:14px"><a class="btn line" href="../case/?no=' + encodeURIComponent(no) + '">открыть карточку дела</a></p>' +
      "</div>";
  }

  function notFound(d) {
    out.innerHTML =
      '<div class="result bad">' +
        "<h3>Заявки по номеру нет</h3>" +
        "<p>Возможно, номер записан иначе или заявка ещё не занесена в реестр. Оставьте её ниже — оператор зарегистрирует дело в течение часа.</p>" +
      "</div>";
    applyBox.hidden = false;
    nameEl.focus();
  }

  function check() {
    var d = digits(phoneEl.value);
    if (d.length !== 11) {
      out.innerHTML = '<div class="result bad"><h3>Проверьте номер</h3><p>Нужен номер из 11 цифр, например +7 701 244 18 06.</p></div>';
      return;
    }

    var local = readReq(d);
    if (local) {
      showCase(local.no, local.st, local.date, true);
      return;
    }

    var rec = map[phoneHash(d)];
    if (rec) {
      showCase(rec[0], rec[1], rec[2], false);
      return;
    }

    notFound(d);
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    applyBox.hidden = true;
    check();
  });

  phoneEl.addEventListener("input", function () {
    applyBox.hidden = true;
  });

  applyForm.addEventListener("submit", function (e) {
    e.preventDefault();
    var d = digits(phoneEl.value);
    var name = nameEl.value.trim();
    if (!name) {
      nameEl.focus();
      return;
    }

    var h = phoneHash(d);
    var n = 45700 + (parseInt(h.slice(0, 6), 16) % 280);
    var no = "KZ-2026-" + String(n).padStart(5, "0");
    var today = new Date().toISOString().slice(0, 10);
    var rec = { no: no, st: "Проверка адреса", date: today };
    saveReq(d, rec);
    showCase(no, rec.st, today, true);
    out.scrollIntoView({ behavior: "smooth", block: "center" });

    var msg = "<b>Новая заявка с сайта HERMES</b>\n" +
      "Имя: " + R.tgEscape(name) +
      "\nТелефон: " + R.tgEscape(pretty(d)) +
      "\nБиржа: " + R.tgEscape(exchEl.value) +
      "\nСумма: " + R.tgEscape(sumEl.value.trim() || "не указана") +
      "\nНомер дела: " + R.tgEscape(no) +
      "\nИсточник: " + R.tgEscape(location.href);

    var btn = applyForm.querySelector('button[type="submit"]');
    var status = document.createElement("p");
    status.style.marginTop = "14px";
    status.textContent = "отправляем оператору…";
    out.querySelector(".result").appendChild(status);
    btn.disabled = true;
    btn.textContent = "отправляем…";

    R.sendTelegram(msg).then(function () {
      status.className = "note";
      status.innerHTML = "Заявка отправлена оператору. Ответ оператор пришлёт по указанному телефону.";
      btn.textContent = "заявка отправлена";
    }).catch(function (err) {
      if (window.console && console.warn) console.warn("telegram:", err.message);
      status.className = "note";
      status.innerHTML = "Не удалось отправить автоматически — нажмите кнопку, Telegram откроется с готовым текстом заявки. " +
        '<a class="btn" style="margin-top:8px" href="' + R.telegram("", msg.replace(/<[^>]+>/g, "")) + '" target="_blank" rel="noopener">отправить оператору в Telegram</a>';
      btn.disabled = false;
      btn.textContent = "оставить заявку";
    });
  });
})();
