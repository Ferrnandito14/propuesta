/* Menú en teléfono y filtros de la cartelera. La página se lee completa sin JavaScript. */
(function () {
  "use strict";
  document.documentElement.classList.add("js");

  var btn = document.querySelector(".menu-btn");
  var nav = document.getElementById("menu");
  if (btn && nav) {
    btn.addEventListener("click", function () {
      var abierto = nav.classList.toggle("abierto");
      btn.setAttribute("aria-expanded", abierto ? "true" : "false");
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && nav.classList.contains("abierto")) {
        nav.classList.remove("abierto");
        btn.setAttribute("aria-expanded", "false");
        btn.focus();
      }
    });
  }

  var filtros = document.querySelectorAll(".filtros button");
  var obras = document.querySelectorAll("[data-estado]");
  var vacio = document.querySelector(".filtro-vacio");
  filtros.forEach(function (b) {
    b.addEventListener("click", function () {
      var f = b.getAttribute("data-filtro");
      var vistos = 0;
      filtros.forEach(function (o) { o.setAttribute("aria-pressed", o === b ? "true" : "false"); });
      obras.forEach(function (o) {
        var ver = f === "todas" || o.getAttribute("data-estado") === f;
        o.hidden = !ver;
        if (ver) vistos++;
      });
      if (vacio) vacio.hidden = vistos > 0;
    });
  });
})();
