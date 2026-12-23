/* Visión al Mundo · propuesta de diseño de Fernando Romero */
(function () {
  'use strict';

  // Menú del teléfono
  var btn = document.querySelector('.menu-btn');
  var nav = document.getElementById('nav');
  if (btn && nav) {
    btn.addEventListener('click', function () {
      var abierto = nav.classList.toggle('abierta');
      btn.setAttribute('aria-expanded', abierto ? 'true' : 'false');
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && nav.classList.contains('abierta')) {
        nav.classList.remove('abierta');
        btn.setAttribute('aria-expanded', 'false');
        btn.focus();
      }
    });
  }

  // Franja: se ocultan los avisos cuya fecha ya pasó (hora de Caracas)
  var hoy = new Date(Date.now() - 4 * 3600 * 1000).toISOString().slice(0, 10);
  document.querySelectorAll('.franja a[data-fin]').forEach(function (a) {
    if (a.getAttribute('data-fin') < hoy) a.hidden = true;
  });

  // Fichas: cuando pasa la fecha, el estado cambia a «Realizado» y se quita «Guardar en mi calendario»
  document.querySelectorAll('.ficha[data-fin]').forEach(function (f) {
    if (f.getAttribute('data-fin') >= hoy) return;
    var e = f.querySelector('.estado');
    if (e) { e.textContent = 'Realizado'; e.className = 'estado e-realizado'; }
    var g = f.querySelector('[data-ics]');
    if (g) g.remove();
    f.querySelectorAll('.pend').forEach(function (x) { x.remove(); });
  });

  // Filtros del calendario
  var filtros = document.querySelectorAll('.filtros button');
  var fichas = document.querySelectorAll('.ficha[data-tipo]');
  var aviso = document.getElementById('filtro-aviso');
  filtros.forEach(function (b) {
    b.addEventListener('click', function () {
      var tipo = b.getAttribute('data-filtro');
      filtros.forEach(function (o) { o.setAttribute('aria-pressed', o === b ? 'true' : 'false'); });
      var n = 0;
      fichas.forEach(function (f) {
        var ver = tipo === 'todo' || f.getAttribute('data-tipo') === tipo;
        f.hidden = !ver;
        if (ver) n++;
      });
      if (aviso) aviso.textContent = n === 1 ? 'Se muestra 1 actividad.' : 'Se muestran ' + n + ' actividades.';
    });
  });

  // Agregar al calendario del teléfono (.ics, sin servidor). Caracas es UTC-4 todo el año.
  function dosDig(n) { return (n < 10 ? '0' : '') + n; }
  function utc(s) {
    var p = s.split(/[-T:]/).map(Number);
    var d = new Date(Date.UTC(p[0], p[1] - 1, p[2], p[3] + 4, p[4]));
    return d.getUTCFullYear() + dosDig(d.getUTCMonth() + 1) + dosDig(d.getUTCDate()) + 'T' + dosDig(d.getUTCHours()) + dosDig(d.getUTCMinutes()) + '00Z';
  }
  function esc(t) { return String(t || '').replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\n/g, '\\n'); }
  function plegar(linea) {
    var bytes = new TextEncoder().encode(linea);
    if (bytes.length <= 75) return linea;
    var out = [], actual = '', n = 0, lim = 75;
    Array.from(linea).forEach(function (ch) {
      var b = new TextEncoder().encode(ch).length;
      if (n + b > lim) { out.push(actual); actual = ' '; n = 1; lim = 75; }
      actual += ch; n += b;
    });
    out.push(actual);
    return out.join('\r\n');
  }
  document.querySelectorAll('[data-ics]').forEach(function (b) {
    b.addEventListener('click', function () {
      var d = JSON.parse(b.getAttribute('data-ics'));
      var ahora = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '');
      var lineas = [
        'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Vision al Mundo//Propuesta//ES',
        'BEGIN:VEVENT',
        'UID:' + d.id + '@visionalmundo-propuesta',
        'DTSTAMP:' + ahora,
        'DTSTART:' + utc(d.inicio),
        'DTEND:' + utc(d.fin)
      ];
      if (d.semanal) lineas.push('RRULE:FREQ=WEEKLY');
      lineas.push('SUMMARY:' + esc(d.titulo),
        'LOCATION:' + esc('Ministerio Internacional Visión al Mundo, avenida 5 de Julio, Puerto La Cruz'),
        'DESCRIPTION:' + esc(d.nota),
        'END:VEVENT', 'END:VCALENDAR');
      var ics = lineas.map(plegar).join('\r\n') + '\r\n';
      var url = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' }));
      var a = document.createElement('a');
      a.href = url; a.download = d.id + '.ics';
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
    });
  });

  // Prédicas: no se carga nada de YouTube hasta que se pulsa
  document.querySelectorAll('.video').forEach(function (v) {
    v.addEventListener('click', function () {
      var id = v.getAttribute('data-yt');
      var msj = document.getElementById(v.getAttribute('aria-describedby'));
      if (!id) {
        if (msj) msj.textContent = 'Aquí se reproducirá la prédica cuando la iglesia nos pase el enlace de su canal.';
        return;
      }
      var f = document.createElement('iframe');
      f.src = 'https://www.youtube-nocookie.com/embed/' + encodeURIComponent(id) + '?autoplay=1';
      f.title = (v.getAttribute('aria-label') || 'Video').replace('Reproducir: ', '');
      f.allow = 'autoplay; encrypted-media; picture-in-picture';
      f.allowFullscreen = true;
      f.style.cssText = 'display:block;width:100%;aspect-ratio:16/9;height:auto;border:0;border-radius:18px';
      v.replaceWith(f);
      f.focus();
    });
  });
})();

/* Primera visita: arma el aviso para la iglesia */
(function () {
  var f = document.getElementById('visita'); if (!f) return;
  f.hidden = false;
  f.addEventListener('submit', function (e) {
    e.preventDefault();
    var n = Math.max(1, parseInt(f.n.value, 10) || 1), h = f.querySelector('[name=hora]:checked').value;
    window.open('https://wa.me/?text=' + encodeURIComponent('Hola, es mi primera vez en Visión al Mundo. Quiero ir este domingo al servicio de las ' + h + '. ' +
      (n === 1 ? 'Voy por mi cuenta' : 'Vamos ' + n + ' personas') + (f.ninos.checked ? ', con niños. ¿Dónde los recibe VAMI?' : '.')), '_blank', 'noopener');
  });
})();
