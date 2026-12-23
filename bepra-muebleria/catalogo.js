/* © 2026 Fernando Romero. Propuesta de diseño para Mueblería Bepra.
   Todo el contenido ya está en el HTML. Este archivo solo filtra el catálogo,
   arma los mensajes de WhatsApp y redirige los enlaces viejos de las fichas.
   El número de WhatsApp queda vacío (wa.me/?text=): lo pone el negocio si acepta. */
(function () {
  'use strict';
  var WA = 'https://wa.me/?text=';

  /* Enlaces viejos: mueble.html?m=<id> pasa a mueble-<id>.html */
  var viejo = new URLSearchParams(location.search).get('m');
  if (/mueble\.html$/.test(location.pathname) && viejo && /^[a-z0-9-]+$/.test(viejo)) {
    location.replace('mueble-' + viejo + '.html');
    return;
  }

  /* Menú del teléfono */
  var abrir = document.querySelector('.abrir'), movil = document.getElementById('menuMovil');
  if (abrir && movil) {
    abrir.addEventListener('click', function () {
      var ver = movil.classList.toggle('ver');
      abrir.setAttribute('aria-expanded', ver ? 'true' : 'false');
      abrir.setAttribute('aria-label', ver ? 'Cerrar menú' : 'Abrir menú');
    });
    document.addEventListener('keydown', function (ev) {
      if (ev.key === 'Escape' && movil.classList.contains('ver')) {
        movil.classList.remove('ver');
        abrir.setAttribute('aria-expanded', 'false');
        abrir.setAttribute('aria-label', 'Abrir menú');
        abrir.focus();
      }
    });
  }

  /* Botón flotante: en el inicio aparece al bajar, para no tapar la portada */
  var flota = document.querySelector('.flota');
  if (flota) {
    var conHero = !!document.querySelector('.hero');
    var revisar = function () { flota.classList.toggle('ver', !conHero || window.scrollY > window.innerHeight * 0.5); };
    window.addEventListener('scroll', revisar, {passive: true});
    revisar();
  }

  /* Formularios que arman el mensaje de WhatsApp */
  function val(form, nombre) {
    var el = form.elements[nombre];
    if (!el) return '';
    if (el.length && !el.tagName) {
      var m = [];
      Array.prototype.forEach.call(el, function (x) { if (x.checked) m.push(x.value); });
      return m.join(', ');
    }
    return (el.value || '').trim();
  }
  function armarForm(form, armar) {
    var previa = form.querySelector('.previa');
    function actualizar() { if (previa) previa.textContent = armar().join('\n'); }
    form.addEventListener('input', actualizar);
    form.addEventListener('change', actualizar);
    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      window.open(WA + encodeURIComponent(armar().join('\n')), '_blank', 'noopener');
    });
    actualizar();
  }

  var cotizar = document.getElementById('cotizar');
  if (cotizar) {
    armarForm(cotizar, function () {
      var l = ['Hola, Bepra. Quiero cotizar un mueble a medida.'];
      var tipo = val(cotizar, 'tipo'), espacio = val(cotizar, 'espacio');
      var an = val(cotizar, 'ancho'), al = val(cotizar, 'alto'), fo = val(cotizar, 'fondo');
      if (tipo) l.push('- Mueble: ' + tipo);
      if (espacio) l.push('- Espacio: ' + espacio);
      if (an || al || fo) l.push('- Medidas aproximadas: ' + [an && 'ancho ' + an + ' cm', al && 'alto ' + al + ' cm', fo && 'fondo ' + fo + ' cm'].filter(Boolean).join(', '));
      var mat = val(cotizar, 'material'); if (mat) l.push('- Material o acabado: ' + mat);
      var ref = val(cotizar, 'referencia'); if (ref) l.push('- Referencia: ' + ref);
      var ciu = val(cotizar, 'ciudad'); if (ciu) l.push('- Ciudad de entrega: ' + ciu);
      l.push('Les envío fotos del espacio por aquí.');
      return l;
    });
  }

  var pedir = document.getElementById('pedir');
  if (pedir) {
    armarForm(pedir, function () {
      var l = ['Hola, Bepra. Vi su catálogo y me interesa este modelo:', '- ' + pedir.getAttribute('data-nombre') + ' (ref. ' + pedir.getAttribute('data-ref') + ')'];
      var m = val(pedir, 'medida'), c = val(pedir, 'color'), ci = val(pedir, 'ciudad');
      if (m) l.push('- Medida: ' + m);
      if (c) l.push('- Color o acabado: ' + c);
      if (ci) l.push('- Ciudad de entrega: ' + ci);
      l.push('¿Me pueden indicar precio, medidas y tiempo de entrega?');
      return l;
    });
  }

  /* Catálogo: filtra lo que ya está en la página */
  var grilla = document.getElementById('grilla');
  var caja = document.querySelector('.filtros-box');
  if (grilla && caja) {
    var items = Array.prototype.slice.call(document.querySelectorAll('[data-prod]'));
    var grupos = {cat: caja.querySelector('[data-grupo="cat"]'), amb: caja.querySelector('[data-grupo="amb"]')};
    var modos = caja.querySelectorAll('[data-modo]');
    var aparte = document.getElementById('aparte'), vacio = document.getElementById('vacio'), cuenta = document.getElementById('cuenta');
    var q = new URLSearchParams(location.search);
    var estado = {modo: 'cat', valor: 'todo'};
    var existe = function (modo, v) { return /^[a-z]+$/.test(v || '') && !!grupos[modo].querySelector('[data-f="' + v + '"]'); };
    if (existe('amb', q.get('amb'))) estado = {modo: 'amb', valor: q.get('amb')};
    else if (existe('cat', q.get('cat'))) estado = {modo: 'cat', valor: q.get('cat')};

    var pintar = function () {
      Array.prototype.forEach.call(modos, function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-modo') === estado.modo ? 'true' : 'false'); });
      ['cat', 'amb'].forEach(function (m) {
        grupos[m].hidden = m !== estado.modo;
        Array.prototype.forEach.call(grupos[m].querySelectorAll('button'), function (b) {
          b.setAttribute('aria-pressed', m === estado.modo && b.getAttribute('data-f') === estado.valor ? 'true' : 'false');
        });
      });
      var con = 0, sin = 0;
      items.forEach(function (it) {
        var ok = estado.valor === 'todo' || (estado.modo === 'cat' ? it.getAttribute('data-cat') === estado.valor : (' ' + it.getAttribute('data-amb') + ' ').indexOf(' ' + estado.valor + ' ') > -1);
        it.hidden = !ok;
        if (ok) { if (it.classList.contains('sin')) sin++; else con++; }
      });
      if (aparte) aparte.hidden = sin === 0;
      vacio.hidden = con > 0;
      var nombre = estado.valor === 'todo' ? '' : grupos[estado.modo].querySelector('[data-f="' + estado.valor + '"]').textContent;
      cuenta.textContent = con + (con === 1 ? ' modelo' : ' modelos') + (sin ? ' y ' + sin + ' sin foto' : '') + (nombre ? (estado.modo === 'amb' ? ' para ' : ' en ') + nombre : '');
      var u = new URL(location.href);
      u.searchParams.delete('cat'); u.searchParams.delete('amb');
      if (estado.valor !== 'todo') u.searchParams.set(estado.modo, estado.valor);
      history.replaceState(null, '', u);
    };
    caja.addEventListener('click', function (ev) {
      var b = ev.target.closest('button'); if (!b) return;
      if (b.hasAttribute('data-modo')) {
        var m = b.getAttribute('data-modo');
        if (m !== estado.modo) { estado = {modo: m, valor: 'todo'}; pintar(); }
      } else if (b.hasAttribute('data-f')) {
        estado.valor = b.getAttribute('data-f'); pintar();
      }
    });
    pintar();
  }
})();

/* Mi lista: junta varios muebles y los pide en un solo mensaje. Se guarda solo en este navegador. */
(function () {
  'use strict';
  var K = 'bepra-lista', lista = [];
  try { lista = JSON.parse(localStorage.getItem(K)) || []; } catch (e) {}
  if (!Array.isArray(lista)) lista = [];
  var btn = document.querySelector('[data-lista-ref]');
  var barra = document.createElement('div'); barra.className = 'mi-lista'; barra.setAttribute('role', 'region'); barra.setAttribute('aria-label', 'Mi lista de muebles'); barra.hidden = true;
  var txt = document.createElement('p'), ir = document.createElement('a'), fuera = document.createElement('button');
  ir.className = 'btn oro'; ir.target = '_blank'; ir.rel = 'noopener'; ir.textContent = 'Pedir la lista';
  fuera.type = 'button'; fuera.textContent = 'Vaciar'; fuera.className = 'vaciar';
  barra.appendChild(txt); barra.appendChild(ir); barra.appendChild(fuera); document.body.appendChild(barra);
  function esta(r) { return lista.some(function (x) { return x.r === r; }); }
  function pintar() {
    try { localStorage.setItem(K, JSON.stringify(lista)); } catch (e) {}
    barra.hidden = !lista.length; document.body.classList.toggle('con-lista', !!lista.length);
    txt.textContent = (lista.length === 1 ? '1 mueble' : lista.length + ' muebles') + ' en su lista';
    ir.href = 'https://wa.me/?text=' + encodeURIComponent('Hola, Bepra. Vi su catálogo y me interesan estos modelos:\n' + lista.map(function (x) { return '- ' + x.n + ' (ref. ' + x.r + ')'; }).join('\n') + '\n¿Me pueden indicar precio, medidas y tiempo de entrega?');
    if (btn) { var on = esta(btn.getAttribute('data-lista-ref')); btn.setAttribute('aria-pressed', on ? 'true' : 'false'); btn.textContent = on ? 'En su lista. Quitar' : 'Agregar a mi lista'; }
  }
  if (btn) {
    btn.hidden = false;
    btn.addEventListener('click', function () {
      var r = btn.getAttribute('data-lista-ref');
      lista = esta(r) ? lista.filter(function (x) { return x.r !== r; }) : lista.concat([{ r: r, n: btn.getAttribute('data-lista-n') }]);
      pintar();
    });
  }
  fuera.addEventListener('click', function () { lista = []; pintar(); });
  pintar();
})();
