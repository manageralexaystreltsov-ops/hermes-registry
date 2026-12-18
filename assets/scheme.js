(function () {
  "use strict";

  var N = window.HERMES_NETWORK;
  if (!N) return;

  Array.prototype.forEach.call(document.querySelectorAll("[data-net]"), function (el) {
    var key = el.getAttribute("data-net");
    if (N.summary[key] != null) {
      el.textContent = String(N.summary[key]).replace(/\B(?=(\d{3})+(?!\d))/g, " ");
    }
  });

  var box = document.getElementById("council");
  if (box) {
    box.innerHTML = "";
    N.council.forEach(function (m) {
      var card = document.createElement("div");
      card.className = "council-card";
      card.innerHTML =
        '<div class="mono-ava">' + m.mono + "</div>" +
        "<b>" + m.name + "</b>" +
        '<span class="cc-city">' + m.city + " · " + m.role + "</span>" +
        '<span class="cc-back">' + m.back + "</span>" +
        '<p>' + m.note + "</p>";
      box.appendChild(card);
    });
  }

  var partners = document.getElementById("partners");
  if (partners) {
    partners.innerHTML = "";
    N.partners.forEach(function (p) {
      var a = document.createElement("a");
      a.className = "partner";
      a.href = p.url;
      a.target = "_blank";
      a.rel = "noopener";
      a.innerHTML = "<b>" + p.name + "</b><span>" + p.role + "</span><p>" + p.note + "</p>";
      partners.appendChild(a);
    });
  }
})();
