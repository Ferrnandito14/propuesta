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

  // Agregar al calendario del teléfono (.ics, sin servidor)
  function dosDig(n) { return (n < 10 ? '0' : '') + n; }
  function fechaIcs(s) { return s.replace(/[-:]/g, '') + '00'; }
  document.querySelectorAll('[data-ics]').forEach(function (b) {
    b.addEventListener('click', function () {
      var d = JSON.parse(b.getAttribute('data-ics'));
      var ahora = new Date();
      var sello = ahora.getUTCFullYear() + dosDig(ahora.getUTCMonth() + 1) + dosDig(ahora.getUTCDate()) + 'T000000Z';
      var ics = [
        'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Vision al Mundo//Propuesta//ES',
        'BEGIN:VEVENT',
        'UID:' + d.id + '@visionalmundo-propuesta',
        'DTSTAMP:' + sello,
        'DTSTART;TZID=America/Caracas:' + fechaIcs(d.inicio),
        'DTEND;TZID=America/Caracas:' + fechaIcs(d.fin),
        'SUMMARY:' + d.titulo,
        'LOCATION:Ministerio Internacional Visión al Mundo, avenida 5 de Julio, Puerto La Cruz',
        'DESCRIPTION:' + (d.nota || ''),
        'END:VEVENT', 'END:VCALENDAR'
      ].join('\r\n');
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
      f.title = v.querySelector('.vt').textContent;
      f.allow = 'autoplay; encrypted-media; picture-in-picture';
      f.allowFullscreen = true;
      f.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;border:0';
      v.replaceWith(f);
    });
  });
})();
