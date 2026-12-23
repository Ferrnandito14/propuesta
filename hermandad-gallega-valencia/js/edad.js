/* Busca escuelas por edad en las tablas de horarios de esta misma página. */
(function () {
  "use strict";
  var f = document.getElementById("buscaEdad"), out = document.getElementById("edadRes");
  if (!f || !out) return;
  f.hidden = false;
  function rango(t) {
    var n = (t.match(/\d+/g) || []).map(Number);
    if (!n.length || /mes/i.test(t)) return null;
    if (/más de/i.test(t)) return [n[0], 120];
    if (/adelante/i.test(t)) return [n[0], 120];
    return [n[0], n[1] || n[0]];
  }
  f.addEventListener("submit", function (e) {
    e.preventDefault();
    var v = parseInt(document.getElementById("edadN").value, 10);
    out.innerHTML = "";
    if (isNaN(v) || v < 0) { out.textContent = "Escribe la edad en años."; return; }
    var filas = [];
    document.querySelectorAll("details.disc").forEach(function (d) {
      var dep = d.querySelector("summary").textContent.trim();
      d.querySelectorAll("tbody tr").forEach(function (tr) {
        var c = Array.prototype.map.call(tr.children, function (x) { return x.textContent.trim(); });
        var r = rango(c[1] || "");
        if (r && v >= r[0] && v <= r[1]) filas.push([dep, c[0], c[2], c[3]]);
      });
    });
    var h = document.createElement("h3");
    h.textContent = filas.length ? "Para " + v + (v === 1 ? " año" : " años") : "No hay horarios publicados para esa edad";
    out.appendChild(h);
    if (!filas.length) { var p = document.createElement("p"); p.textContent = "Pregunta en la Secretaría de Deporte con el formulario de abajo."; out.appendChild(p); return; }
    var ul = document.createElement("ul"), por = {};
    filas.forEach(function (x) { (por[x[0]] = por[x[0]] || []).push(x); });
    Object.keys(por).forEach(function (k) {
      var li = document.createElement("li"), b = document.createElement("b"); b.textContent = k; li.appendChild(b);
      por[k].forEach(function (x) { var s = document.createElement("span"); s.textContent = x[1] + ": " + x[2].toLowerCase() + ", " + x[3]; li.appendChild(s); });
      ul.appendChild(li);
    });
    out.appendChild(ul);
  });
})();
