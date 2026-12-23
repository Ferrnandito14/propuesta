/*
 * reserva.js · Formulario que arma el mensaje de WhatsApp
 * © 2026 Fernando Romero. Módulo de las propuestas de diseño.
 *
 * Qué hace
 *   Lee un formulario normal de HTML, valida los campos, arma un mensaje
 *   claro (fecha y hora en palabras) y abre WhatsApp con ese texto escrito.
 *   No usa servidor ni guarda datos: todo pasa en el navegador del cliente.
 *
 * Cómo se usa en otra propuesta
 *   1. Copia reserva.js y reserva.css a la carpeta del negocio.
 *   2. En el HTML, envuelve cada pregunta en un contenedor con estos atributos:
 *        data-campo                   marca el contenedor (obligatorio)
 *        data-etiqueta="Fecha"        nombre que sale en el mensaje
 *        data-requerido               si hay que llenarlo sí o sí
 *        data-error="Texto"           mensaje propio cuando falta (opcional)
 *        data-mostrar-si="tipo=VIP"   solo se muestra y se envía si el control
 *                                     con name="tipo" vale "VIP" (opcional;
 *                                     admite varios valores: "tipo=A|B")
 *        data-unidad="maleta|maletas" para números: singular|plural (opcional)
 *        data-fecha="ida"             en un campo de hora: con qué fecha se
 *                                     compara para avisar si ya pasó (opcional;
 *                                     por defecto, el primer campo de fecha)
 *      Dentro va un solo control (input, select, textarea) o un grupo de
 *      radios con el mismo name. En los radios, el texto que sale en el
 *      mensaje es el atributo data-texto o, si no hay, el value.
 *   3. Llama al módulo al final de la página:
 *        ReservaWA.iniciar({
 *          formulario: '#mi-form',      // el <form>
 *          vista: '#mi-vista',          // dónde se ve el mensaje en vivo (opcional)
 *          numero: '',                  // solo dígitos con código de país;
 *                                       // vacío = WhatsApp pregunta a quién enviarlo
 *          saludo: 'Hola. Quiero reservar:',
 *          cierre: 'Enviado desde la web.',
 *          aviso: '#mi-aviso',          // texto de estado tras enviar (opcional)
 *          avisoEnvio: 'Abriendo WhatsApp…' // texto de ese aviso (opcional)
 *        });
 *   4. Para rellenar un campo desde otro botón de la página (por ejemplo
 *      «Cotizar servicio corporativo»), pon en ese botón
 *      data-reserva="name=valor" y un href al formulario: el módulo marca ese
 *      valor al pulsarlo y quita el error de ese campo si lo había.
 *      Si la página tiene dos formularios, añade data-reserva-form="#mi-form".
 *
 * Reglas del mensaje
 *   - Solo salen los campos visibles y con respuesta.
 *   - La fecha sale como «viernes 18 de diciembre de 2026» y la hora como
 *     «3:30 p. m.», para que nadie tenga que adivinar el formato.
 *   - Una fecha anterior a hoy da error, y si la fecha es hoy y la hora ya
 *     pasó, también. El calendario del teléfono no deja elegir días pasados.
 *   - Los números sin atributo step deben ser enteros (no «2.5 personas»).
 */
(function () {
  'use strict';

  var DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
  var MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio',
    'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];

  /* «2026-12-18» → «viernes 18 de diciembre de 2026». Se arma a mano para no
     depender del idioma del teléfono del cliente. */
  function fechaEnPalabras(iso) {
    var p = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || '');
    if (!p) return iso;
    var d = new Date(+p[1], +p[2] - 1, +p[3]);
    return DIAS[d.getDay()] + ' ' + d.getDate() + ' de ' + MESES[d.getMonth()] + ' de ' + d.getFullYear();
  }

  /* «15:30» → «3:30 p. m.», «00:15» → «12:15 a. m. (medianoche)». */
  function horaEnPalabras(hhmm) {
    var p = /^(\d{2}):(\d{2})/.exec(hhmm || '');
    if (!p) return hhmm;
    var h = +p[1], m = p[2];
    var sufijo = h < 12 ? 'a. m.' : 'p. m.';
    var h12 = h % 12 === 0 ? 12 : h % 12;
    var extra = h === 0 ? ' (medianoche)' : (h === 12 && m === '00' ? ' (mediodía)' : '');
    return h12 + ':' + m + ' ' + sufijo + extra;
  }

  /* Fecha de hoy en formato del campo date, con la hora local del cliente. */
  function hoyISO() {
    var d = new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }

  /* Los controles de un contenedor data-campo. */
  function controles(campo) {
    return [].slice.call(campo.querySelectorAll('input, select, textarea'));
  }

  /* El valor que sale en el mensaje, ya en palabras. Vacío si no hay respuesta. */
  function valorLegible(campo) {
    var cs = controles(campo);
    if (!cs.length) return '';
    var c = cs[0];
    if (c.type === 'radio') {
      var marcado = cs.filter(function (r) { return r.checked; })[0];
      return marcado ? (marcado.getAttribute('data-texto') || marcado.value) : '';
    }
    if (c.type === 'checkbox') {
      return cs.filter(function (r) { return r.checked; })
        .map(function (r) { return r.getAttribute('data-texto') || r.value; }).join(', ');
    }
    var v = (c.value || '').trim();
    if (!v) return '';
    if (c.tagName === 'SELECT') return c.options[c.selectedIndex].text;
    if (c.type === 'date') return fechaEnPalabras(v);
    if (c.type === 'time') return horaEnPalabras(v);
    if (c.type === 'number') {
      var u = (campo.getAttribute('data-unidad') || '').split('|');
      if (u[0]) return v + ' ' + (+v === 1 ? u[0] : (u[1] || u[0]));
    }
    return v.replace(/\s+/g, ' ');
  }

  /* Valor crudo de un name (para data-mostrar-si). */
  function valorDe(form, name) {
    var els = form.querySelectorAll('[name="' + name + '"]');
    for (var i = 0; i < els.length; i++) {
      var e = els[i];
      if (e.type === 'radio' || e.type === 'checkbox') { if (e.checked) return e.value; }
      else return e.value;
    }
    return '';
  }

  /* Muestra u oculta los campos que dependen de otro. */
  function aplicarCondiciones(form) {
    form.querySelectorAll('[data-campo][data-mostrar-si]').forEach(function (campo) {
      var regla = campo.getAttribute('data-mostrar-si').split('=');
      var visibles = (regla[1] || '').split('|');
      campo.hidden = visibles.indexOf(valorDe(form, regla[0])) === -1;
    });
  }

  /* Pone o quita el texto de error debajo del campo, enlazado para lectores de pantalla. */
  function marcarError(campo, texto) {
    var err = campo.querySelector('.rwa-error');
    if (!err) {
      err = document.createElement('p');
      err.className = 'rwa-error';
      err.id = 'rwa-e-' + Math.random().toString(36).slice(2, 8);
      campo.appendChild(err);
    }
    err.textContent = texto || '';
    err.hidden = !texto;
    campo.classList.toggle('rwa-mal', !!texto);
    // Se suma o se quita solo el id del error, sin borrar otras descripciones del campo.
    controles(campo).forEach(function (c) {
      var ids = (c.getAttribute('aria-describedby') || '').split(/\s+/).filter(function (x) { return x && x !== err.id; });
      if (texto) { c.setAttribute('aria-invalid', 'true'); ids.push(err.id); }
      else c.removeAttribute('aria-invalid');
      if (ids.length) c.setAttribute('aria-describedby', ids.join(' '));
      else c.removeAttribute('aria-describedby');
    });
  }

  /* Revisa un campo. Devuelve el texto del error o ''. */
  function revisar(form, campo) {
    if (campo.hidden) return '';
    var cs = controles(campo), c = cs[0];
    var valor = valorLegible(campo);
    if (campo.hasAttribute('data-requerido') && !valor) {
      return campo.getAttribute('data-error') || 'Falta este dato.';
    }
    if (!valor || !c) return '';
    if (c.type === 'number') {
      var n = +c.value;
      if (!c.step && n % 1 !== 0) return 'Escribe un número entero.';
      if (c.min !== '' && n < +c.min) return 'El mínimo es ' + c.min + '.';
      if (c.max !== '' && n > +c.max) return 'Para más de ' + c.max + ', cuéntanos en el comentario.';
    }
    if (c.type === 'date' && c.value < hoyISO()) return 'Esa fecha ya pasó.';
    if (c.type === 'time') {
      var ref = campo.getAttribute('data-fecha');
      var f = form.querySelector(ref ? '[name="' + ref + '"]' : 'input[type="date"]');
      if (f && f.value === hoyISO()) {
        var ahora = new Date();
        var p = c.value.split(':');
        if (+p[0] * 60 + +p[1] < ahora.getHours() * 60 + ahora.getMinutes()) return 'Esa hora de hoy ya pasó.';
      }
    }
    return '';
  }

  /* Arma el texto completo del mensaje. */
  function armarMensaje(form, op) {
    var lineas = [op.saludo || ''];
    form.querySelectorAll('[data-campo]').forEach(function (campo) {
      if (campo.hidden) return;
      var v = valorLegible(campo);
      if (v) lineas.push('• ' + campo.getAttribute('data-etiqueta') + ': ' + v);
    });
    if (op.cierre) lineas.push('', op.cierre);
    return lineas.join('\n').trim();
  }

  function enlace(numero, texto) {
    var n = String(numero || '').replace(/\D/g, '');
    return 'https://wa.me/' + n + '?text=' + encodeURIComponent(texto);
  }

  function iniciar(op) {
    var form = document.querySelector(op.formulario);
    if (!form) return;
    var vista = op.vista ? document.querySelector(op.vista) : null;
    var aviso = op.aviso ? document.querySelector(op.aviso) : null;
    form.setAttribute('novalidate', '');

    // Ninguna fecha anterior a hoy en el calendario del teléfono.
    form.querySelectorAll('input[type="date"]').forEach(function (d) { d.min = hoyISO(); });

    function refrescar() {
      aplicarCondiciones(form);
      if (vista) vista.textContent = armarMensaje(form, op);
    }

    // Al cambiar un campo: se actualiza la vista y, si tenía error, se vuelve a revisar.
    function alCambiar(e) {
      refrescar();
      var campo = e.target.closest && e.target.closest('[data-campo]');
      if (campo && campo.classList.contains('rwa-mal')) marcarError(campo, revisar(form, campo));
    }
    form.addEventListener('input', alCambiar);
    form.addEventListener('change', alCambiar);

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      refrescar();
      var primero = null;
      form.querySelectorAll('[data-campo]').forEach(function (campo) {
        var t = revisar(form, campo);
        marcarError(campo, t);
        if (t && !primero) primero = campo;
      });
      if (primero) {
        if (aviso) aviso.textContent = 'Revisa los datos marcados antes de enviar.';
        var c = controles(primero)[0];
        // Si el campo con error está dentro de un <details> cerrado, se abre.
        for (var d = primero.parentElement; d; d = d.parentElement) if (d.tagName === 'DETAILS') d.open = true;
        var suave = !(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
        primero.scrollIntoView({ behavior: suave ? 'smooth' : 'auto', block: 'center' });
        if (c) c.focus({ preventScroll: true });
        return;
      }
      var url = enlace(op.numero, armarMensaje(form, op));
      if (aviso) aviso.textContent = op.avisoEnvio ? op.avisoEnvio : op.numero
        ? 'Abriendo WhatsApp con tu reserva escrita.'
        : 'Abriendo WhatsApp. En esta propuesta eliges a quién enviarlo; en la versión final llega directo al negocio.';
      window.open(url, '_blank', 'noopener');
    });

    // Botones de otras partes de la página que dejan un valor marcado (data-reserva="name=valor").
    document.querySelectorAll('[data-reserva]').forEach(function (b) {
      var destino = b.getAttribute('data-reserva-form');
      if (destino && document.querySelector(destino) !== form) return;
      b.addEventListener('click', function () {
        var r = b.getAttribute('data-reserva').split('=');
        form.querySelectorAll('[name="' + r[0] + '"]').forEach(function (c) {
          if (c.type === 'radio' || c.type === 'checkbox') c.checked = c.value === r[1];
          else c.value = r[1];
          var campo = c.closest('[data-campo]');
          if (campo && campo.classList.contains('rwa-mal')) marcarError(campo, '');
        });
        refrescar();
      });
    });

    refrescar();
  }

  window.ReservaWA = {
    iniciar: iniciar,
    // Expuestas para probarlas o reutilizarlas sueltas.
    fechaEnPalabras: fechaEnPalabras,
    horaEnPalabras: horaEnPalabras
  };
})();

/* Hora a la que conviene llegar: 3 horas antes en vuelos internacionales y 2 en nacionales,
   la antelación que recomendó el ministro (El Nacional, 01/09/2026). */
(function () {
  'use strict';
  var h = document.getElementById('r-hvuelo'), out = document.getElementById('r-llegada'), form = document.getElementById('reserva-form');
  if (!h || !out || !form) return;
  function pintar() {
    var t = form.querySelector('[name="tipo_vuelo"]:checked'), p = (h.value || '').split(':');
    if (p.length < 2) { out.hidden = true; return; }
    out.hidden = false;
    if (!t) { out.textContent = 'Elige si tu vuelo es nacional o internacional para calcular la hora.'; return; }
    var antes = t.value === 'Internacional' ? 3 : 2, m = (+p[0] * 60 + +p[1] - antes * 60 + 1440) % 1440, hh = Math.floor(m / 60);
    var previo = +p[0] * 60 + +p[1] < antes * 60 ? ' del día anterior' : '';
    out.innerHTML = 'Conviene estar en el aeropuerto a las <b>' + (hh % 12 || 12) + ':' + String(m % 60).padStart(2, '0') + (hh < 12 ? ' a. m.' : ' p. m.') + '</b>' + previo + (previo ? '. ' : ' ') + 'Súmale el tiempo de camino para elegir la hora de salida.';
  }
  form.addEventListener('input', pintar); form.addEventListener('change', pintar);
})();
