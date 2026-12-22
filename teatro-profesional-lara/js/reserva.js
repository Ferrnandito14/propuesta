/* Arma el mensaje de WhatsApp para pedir información de la escuela.
   Sin servidor: abre wa.me con el texto escrito. El número lo pone el teatro. */
(function () {
  "use strict";
  var NUMERO = ""; // El teatro pone aquí su número, solo dígitos con código de país.

  function abrir(texto) {
    var url = "https://wa.me/" + NUMERO + "?text=" + encodeURIComponent(texto);
    window.open(url, "_blank", "noopener");
  }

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
