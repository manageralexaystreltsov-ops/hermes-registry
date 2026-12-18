(function () {
  "use strict";

  var R = window.Registry;
  var map = window.REGISTRY_DOCS || {};
  var box = document.getElementById("doc-list");
  if (!box) return;

  var items = Object.keys(map).map(function (no) {
    var v = map[no];
    return { no: no, caseNo: v[0], date: v[1], status: v[2] };
  });

  items.sort(function (a, b) {
    if (a.date !== b.date) return a.date < b.date ? 1 : -1;
    return a.no < b.no ? 1 : -1;
  });

  box.innerHTML = items.slice(0, 6).map(function (d) {
    return '<a class="doc-line" href="' + R.verifyUrl(d.no) + '">' +
      '<span class="num">' + d.no + "</span>" +
      '<span class="case">' + d.caseNo + "</span>" +
      '<span class="dt">' + R.date(d.date) + "</span>" +
      '<span class="case-status ' + R.statusClass(d.status) + '"><i></i>' + d.status + "</span>" +
      '<span class="go">проверить</span>' +
      "</a>";
  }).join("");
})();
