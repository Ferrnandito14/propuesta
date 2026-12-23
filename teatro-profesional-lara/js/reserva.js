/* Arma el mensaje de WhatsApp para reservar entradas o pedir información de la escuela.
   Sin servidor: abre wa.me con el texto escrito. El número lo pone el teatro. */
(function () {
  "use strict";
  var NUMERO = ""; // El teatro pone aquí su número, solo dígitos con código de país.

  function abrir(texto) {
    var url = "https://wa.me/" + NUMERO + "?text=" + encodeURIComponent(texto);
    window.open(url, "_blank", "noopener");
  }

  // Reserva de entradas
  var f = document.getElementById("form-reserva");
  if (f) {
    var cant = f.querySelector("#cantidad");
    var resumen = f.querySelector(".resumen");
    var error = f.querySelector(".error");

    function limitar(n) { return Math.max(1, Math.min(20, n || 1)); }
    f.querySelectorAll("[data-paso]").forEach(function (b) {
      b.addEventListener("click", function () {
        cant.value = limitar(parseInt(cant.value, 10) + parseInt(b.getAttribute("data-paso"), 10));
        pintar();
      });
    });

    function texto() {
      var fun = f.funcion.options[f.funcion.selectedIndex];
      var n = limitar(parseInt(cant.value, 10));
      var t = "Hola, quiero reservar entradas.\n" +
        "Obra y función: " + fun.text + "\n" +
        "Cantidad: " + n + (n === 1 ? " entrada" : " entradas") + "\n" +
        "A nombre de: " + (f.nombre.value.trim() || "(sin nombre)");
      if (f.nota && f.nota.value.trim()) t += "\nNota: " + f.nota.value.trim();
      t += "\n¿Cuál es el precio y cómo pago?";
      return t;
    }
    function pintar() { if (resumen) resumen.textContent = texto(); }
    f.addEventListener("input", pintar);
    f.addEventListener("change", function () { cant.value = limitar(parseInt(cant.value, 10)); pintar(); });
    pintar();

    f.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!f.nombre.value.trim()) {
        error.textContent = "Escribe el nombre para la reserva.";
        f.nombre.focus();
        return;
      }
      error.textContent = "";
      abrir(texto());
    });
  }

  // Aviso de la próxima función
  var a = document.getElementById("form-avisos");
  if (a) a.addEventListener("submit", function (ev) {
    ev.preventDefault();
    var g = Array.prototype.map.call(a.querySelectorAll("[name=gusto]:checked"), function (c) { return c.value; });
    var n = limitarAviso(parseInt(a.personas.value, 10)), nom = a.nombre.value.trim();
    abrir("Hola" + (nom ? ", soy " + nom : "") + ". Quiero que me avisen de la próxima función." +
      (g.length ? "\nMe gusta: " + g.join(", ") + "." : "") +
      "\nIríamos " + n + (n === 1 ? " persona." : " personas."));
  });
  function limitarAviso(n) { return Math.max(1, Math.min(60, n || 1)); }

  // Inscripción en la escuela
  var e = document.getElementById("form-escuela");
  if (e) {
    var err = e.querySelector(".error");
    var res = e.querySelector(".resumen");
    function textoEsc() {
      var t = "Hola, quiero información para inscribirme en la escuela de teatro.\n" +
        "Nombre: " + (e.nombre.value.trim() || "(sin nombre)") + "\n" +
        "Edad de quien estudiaría: " + (e.edad.value.trim() || "(sin indicar)") + "\n" +
        "Experiencia: " + e.experiencia.value + "\n" +
        "Horario que me conviene: " + e.horario.value;
      if (e.nota.value.trim()) t += "\nNota: " + e.nota.value.trim();
      t += "\n¿Cuándo empieza el próximo grupo y cuánto cuesta?";
      return t;
    }
    function pintarEsc() { if (res) res.textContent = textoEsc(); }
    e.addEventListener("input", pintarEsc);
    e.addEventListener("change", pintarEsc);
    pintarEsc();
    e.addEventListener("submit", function (ev) {
      ev.preventDefault();
      if (!e.nombre.value.trim()) {
        err.textContent = "Escribe tu nombre.";
        e.nombre.focus();
        return;
      }
      err.textContent = "";
      abrir(textoEsc());
    });
  }
})();
