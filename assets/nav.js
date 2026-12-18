(function () {
  "use strict";
  var top = document.querySelector(".top");
  var btn = top && top.querySelector(".nav-btn");
  if (!btn) return;
  function set(open) {
    top.classList.toggle("open", open);
    btn.setAttribute("aria-expanded", open ? "true" : "false");
  }
  btn.addEventListener("click", function (e) {
    e.stopPropagation();
    set(!top.classList.contains("open"));
  });
  document.addEventListener("click", function (e) {
    if (!top.contains(e.target)) set(false);
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") set(false);
  });
})();
