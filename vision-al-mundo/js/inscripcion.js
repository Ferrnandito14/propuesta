/* Módulo de inscripción con comprobante · Visión al Mundo
   Propuesta: nada se envía ni se guarda; todo ocurre en la pantalla de quien lo prueba. */
(function () {
  'use strict';
  var PRECIO = 2; // precio de ejemplo (el de 2026)
  var form = document.getElementById('form-insc');
  if (!form) return;

  var cant = document.getElementById('i-cant');
  var total = document.getElementById('total');
  var comp = document.getElementById('i-comp');
  var vista = document.getElementById('vista-comp');
  var ref = document.getElementById('i-ref');
  var cRef = document.getElementById('c-ref');
  var cComp = document.getElementById('c-comp');
  var error = document.getElementById('error');
  var ok = document.getElementById('ok');
  var tbody = document.querySelector('#tabla-insc tbody');
  var resumen = document.getElementById('resumen');
  var url = null;

  function metodo() { return form.querySelector('input[name="metodo"]:checked').value; }

  function actualizar() {
    total.textContent = (Number(cant.value) * PRECIO) + ' $';
    var efectivo = metodo() === 'Efectivo en la sede';
    cRef.hidden = efectivo;
    cComp.hidden = efectivo;
  }
  cant.addEventListener('change', actualizar);
  form.querySelectorAll('input[name="metodo"]').forEach(function (r) { r.addEventListener('change', actualizar); });

  comp.addEventListener('change', function () {
    if (url) { URL.revokeObjectURL(url); url = null; }
    var f = comp.files[0];
    if (f && f.type.indexOf('image/') === 0) {
      url = URL.createObjectURL(f);
      vista.src = url;
      vista.style.display = 'block';
    } else {
      vista.removeAttribute('src');
      vista.style.display = 'none';
    }
  });

  function contar() {
    var filas = tbody.querySelectorAll('tr');
    var entradas = 0, verificadas = 0;
    filas.forEach(function (tr) {
      var n = Number(tr.children[1].textContent) || 0;
      entradas += n;
      if (tr.querySelector('.s-ok')) verificadas += n;
    });
    resumen.textContent = filas.length + ' inscripciones · ' + entradas + ' entradas · ' + verificadas + ' con pago verificado · ' + (entradas * PRECIO) + ' $ en total.';
  }

  function marcar(btn) {
    var td = btn.parentNode;
    td.innerHTML = '<span class="sello s-ok">Pago verificado</span>';
    contar();
  }
  tbody.addEventListener('click', function (e) {
    var b = e.target.closest('.verificar');
    if (b) marcar(b);
  });

  function celda(texto) { var td = document.createElement('td'); td.textContent = texto; return td; }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    error.textContent = '';
    var nombre = form.nombre.value.trim();
    var m = metodo();
    var efectivo = m === 'Efectivo en la sede';
    if (!nombre) { error.textContent = 'Falta el nombre de quien inscribe.'; form.nombre.focus(); return; }
    if (!efectivo && !ref.value.trim()) { error.textContent = 'Falta el número de referencia del pago.'; ref.focus(); return; }
    if (!efectivo && !comp.files.length) { error.textContent = 'Falta subir el comprobante de pago.'; comp.focus(); return; }
    if (!document.getElementById('i-acepto').checked) { error.textContent = 'Marca la casilla para aceptar el uso de tus datos.'; document.getElementById('i-acepto').focus(); return; }

    var n = cant.value;
    var tr = document.createElement('tr');
    tr.appendChild(celda(nombre + ' (tu prueba)'));
    tr.appendChild(celda(n));
    tr.appendChild(celda(m));
    tr.appendChild(celda(efectivo ? 'No aplica' : ref.value.trim()));
    var est = document.createElement('td');
    est.innerHTML = '<span class="sello s-rev">Por verificar</span> <button type="button" class="verificar">Marcar verificado</button>';
    est.querySelector('.verificar').setAttribute('aria-label', 'Marcar verificado: ' + nombre);
    tr.appendChild(est);
    tbody.insertBefore(tr, tbody.firstChild);
    contar();

    var texto = 'Hola, me inscribí en el Congreso 2027 de Visión al Mundo.\n' +
      'Nombre: ' + nombre + '\nEntradas: ' + n + ' (' + form.grupo.value + ')\nPago: ' + m +
      (efectivo ? '' : '\nReferencia: ' + ref.value.trim() + '\nLes envío el comprobante en este chat.');
    ok.innerHTML = '';
    var p = document.createElement('p');
    p.textContent = 'Listo, ' + nombre.split(' ')[0] + '. Tu inscripción quedó «Por verificar» y ya aparece en la lista de abajo. En la web real, la iglesia te confirmaría por WhatsApp.';
    var a = document.createElement('a');
    a.className = 'btn';
    a.style.marginTop = '12px';
    a.href = 'https://wa.me/?text=' + encodeURIComponent(texto);
    a.rel = 'noopener';
    a.textContent = efectivo ? 'Avisar por WhatsApp' : 'Enviar el comprobante por WhatsApp';
    ok.appendChild(p); ok.appendChild(a);
    ok.classList.add('ver');
    ok.focus();
    form.reset();
    vista.removeAttribute('src');
    vista.style.display = 'none';
    actualizar();
  });

  actualizar();
  contar();
})();
