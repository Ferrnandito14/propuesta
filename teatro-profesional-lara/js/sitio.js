/* Menú, estado de cada obra según la fecha, filtros de cartelera y cuenta regresiva. */
(function () {
  "use strict";

  // Menú en teléfono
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

  // Fecha de hoy a medianoche, hora de Venezuela
  function hoyVE() {
    var s = new Date().toLocaleDateString("en-CA", { timeZone: "America/Caracas" });
    return new Date(s + "T00:00:00");
  }
  function dia(iso) { return new Date(iso + "T00:00:00"); }
  var hoy = hoyVE();

  // Estado: Próximamente, En cartel, Función pasada
  var NOMBRES = { proxima: "Próximamente", encartel: "En cartel", pasada: "Función pasada" };
  function estadoDe(el) {
    var ini = dia(el.getAttribute("data-inicio"));
    var fin = dia(el.getAttribute("data-fin") || el.getAttribute("data-inicio"));
    if (hoy > fin) return "pasada";
    if (hoy >= ini) return "encartel";
    return "proxima";
  }
  document.querySelectorAll("[data-inicio]").forEach(function (el) {
    var est = estadoDe(el);
    el.setAttribute("data-estado", est);
    var sello = el.querySelector(".sello[data-auto]");
    if (sello) {
      var extra = sello.getAttribute("data-extra");
      sello.textContent = NOMBRES[est] + (est !== "pasada" && extra ? " · " + extra : "");
      sello.className = "sello " + (est === "proxima" ? "" : est);
    }
    if (est === "pasada") {
      el.querySelectorAll("[data-solo-vigente]").forEach(function (x) { x.hidden = true; });
    }
  });

  // Filtros de la cartelera
  var filtros = document.querySelectorAll(".filtros button");
  var lista = document.querySelectorAll(".obras [data-estado]");
  var vacio = document.querySelector(".vacio");
  filtros.forEach(function (b) {
    b.addEventListener("click", function () {
      var f = b.getAttribute("data-filtro");
      filtros.forEach(function (o) { o.setAttribute("aria-pressed", o === b ? "true" : "false"); });
      var vistos = 0;
      lista.forEach(function (o) {
        var desde = o.getAttribute("data-desde");
        var ver = (f === "todas" || o.getAttribute("data-estado") === f) && !(desde && hoy < dia(desde));
        o.hidden = !ver;
        if (ver) vistos++;
      });
      if (vacio) vacio.hidden = vistos > 0;
    });
  });

  // Cuenta regresiva al estreno
  document.querySelectorAll("[data-cuenta]").forEach(function (el) {
    var f = dia(el.getAttribute("data-cuenta"));
    var n = Math.round((f - hoy) / 86400000);
    var b = el.querySelector("b");
    var s = el.querySelector("span");
    if (n > 1) { b.textContent = n; s.textContent = "días para el estreno"; }
    else if (n === 1) { b.textContent = "Mañana"; s.textContent = "es el estreno"; }
    else if (n === 0) { b.textContent = "Hoy"; s.textContent = "es el estreno"; }
    else { el.hidden = true; }
  });

  // Franja: ocultar funciones que ya pasaron
  document.querySelectorAll(".franja [data-fecha]").forEach(function (el) {
    if (hoy > dia(el.getAttribute("data-fecha"))) el.closest(".franja").hidden = true;
  });

  // Textos que cambian después de una función
  document.querySelectorAll("[data-hasta]").forEach(function (el) { el.hidden = hoy > dia(el.getAttribute("data-hasta")); });
  document.querySelectorAll("[data-desde]").forEach(function (el) { el.hidden = hoy < dia(el.getAttribute("data-desde")); });
})();
