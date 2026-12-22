/* © 2026 Fernando Romero. Propuesta de diseño para Mueblería Bepra.
   Catálogo y pedido por WhatsApp, sin servidor. Los productos viven en productos.json.
   El número de WhatsApp queda vacío (wa.me/?text=): lo pone el negocio si acepta. */
(function () {
  'use strict';
  var WA = 'https://wa.me/?text=';
  var ICO_FOTO = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="11" r="2"/><path d="m21 17-5-5-7 7"/></svg>';

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return {'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c];
    });
  }
  function hueco(texto, clase) {
    return '<div class="hueco ' + (clase || '') + '" role="img" aria-label="Espacio para foto del negocio: ' + esc(texto) + '">' +
      ICO_FOTO + '<b>Foto del negocio</b><span>' + esc(texto) + '</span></div>';
  }
  function waTexto(lineas) { return WA + encodeURIComponent(lineas.join('\n')); }
  function msgModelo(p) {
    return waTexto([
      'Hola, Bepra. Vi su catálogo y me interesa este modelo:',
      '- ' + p.nombre + ' (ref. ' + p.ref + ')',
      '¿Me pueden indicar precio, medidas y tiempo de entrega?',
      'Ciudad de entrega: '
    ]);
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

  /* Botón flotante de WhatsApp: aparece al bajar, para no tapar la portada */
  var flota = document.querySelector('.flota');
  if (flota) {
    var conPortada = !!document.querySelector('.portada');
    var revisar = function () { flota.classList.toggle('ver', !conPortada || window.scrollY > window.innerHeight * 0.6); };
    window.addEventListener('scroll', revisar, {passive: true});
    revisar();
  }

  /* Formularios que arman el mensaje de WhatsApp */
  function armarForm(form, armar) {
    var previa = form.querySelector('.previa');
    function actualizar() { if (previa) previa.textContent = armar().join('\n'); }
    form.addEventListener('input', actualizar);
    form.addEventListener('change', actualizar);
    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      window.open(waTexto(armar()), '_blank', 'noopener');
    });
    actualizar();
  }
  function val(form, nombre) {
    var el = form.elements[nombre];
    if (!el) return '';
    if (el.length && !el.tagName) {
      var marcados = [];
      Array.prototype.forEach.call(el, function (x) { if (x.checked) marcados.push(x.value); });
      return marcados.join(', ');
    }
    return (el.value || '').trim();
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

  /* Datos del catálogo */
  var grilla = document.getElementById('grilla');
  var ficha = document.getElementById('ficha');
  var cats = document.querySelector('.ambs');
  if (!grilla && !ficha && !cats) return;

  fetch('productos.json').then(function (r) {
    if (!r.ok) throw new Error(r.status);
    return r.json();
  }).then(function (d) {
    var nombreCat = {};
    d.categorias.forEach(function (c) { nombreCat[c.id] = c.nombre; });
    var F = d.fotos || {};

    /* Foto real con su crédito, o hueco marcado si todavía no hay */
    function foto(id, clase, textoHueco, eager, corto) {
      var f = F[id];
      if (!f) return hueco(textoHueco || 'Foto por confirmar', clase);
      return '<figure class="foto ' + (clase || '') + '"><img src="f/' + esc(id) + '.webp" alt="' + esc(f.alt) + '"' +
        (eager ? '' : ' loading="lazy"') + ' decoding="async"' + (f.pos ? ' style="object-position:' + esc(f.pos) + '"' : '') + '>' +
        '<figcaption><a href="' + esc(f.fuente) + '" target="_blank" rel="noopener"' + (corto ? ' aria-label="Foto: Mueblería Bepra, Instagram ' + esc(f.fecha) + '">Foto: Bepra' : '>Foto: Mueblería Bepra, Instagram ' + esc(f.fecha)) + '</a></figcaption></figure>';
    }
    function marca(p) {
      if (p.estado === 'real') return '<span class="marca-real">Foto real</span>';
      return '<span class="marca-ej">' + (p.estado === 'sinfoto' ? 'Foto por llegar' : 'Modelo de ejemplo') + '</span>';
    }

    function tarjeta(p) {
      var conFoto = p.fotos && p.fotos.length;
      return '<article class="prod' + (conFoto ? '' : ' sinfoto') + '">' + (conFoto ? foto(p.fotos[0]) : '') +
        '<div class="prod-info"><span class="cat-n">' + esc(nombreCat[p.cat]) + ' · ref. ' + esc(p.ref) + '</span>' +
        '<h3><a href="mueble.html?m=' + encodeURIComponent(p.id) + '" style="text-decoration:none">' + esc(p.nombre) + '</a></h3>' +
        marca(p) +
        '<p>' + esc(p.resumen) + '</p>' +
        '<div class="precio"><span>Precio</span><b>' + esc(p.precio) + '</b></div>' +
        '<div class="prod-acc"><a class="btn linea" href="mueble.html?m=' + encodeURIComponent(p.id) + '">Ver ficha</a>' +
        '<a class="btn wa" href="' + msgModelo(p) + '" target="_blank" rel="noopener">Pedir este modelo</a></div>' +
        '</div></article>';
    }

    /* Inicio: categorías con su conteo */
    if (cats) {
      document.querySelectorAll('[data-cat],[data-amb]').forEach(function (a) {
        var c = a.getAttribute('data-cat'), am = a.getAttribute('data-amb');
        var n = d.productos.filter(function (p) { return p.fotos.length && (c ? p.cat === c : (p.amb || []).indexOf(am) > -1); }).length;
        var s = a.querySelector('small');
        if (s) s.textContent = n + (n === 1 ? ' modelo' : ' modelos');
      });
    }

    /* Catálogo con filtros: por tipo de mueble o por ambiente */
    var nombreAmb = {};
    (d.ambientes || []).forEach(function (a) { nombreAmb[a.id] = a.nombre; });
    if (grilla) {
      var filtros = document.getElementById('filtros');
      var modoBox = document.getElementById('modo');
      var q = new URLSearchParams(location.search);
      var estado = {modo: 'cat', valor: 'todo'};
      if (nombreAmb[q.get('amb')]) estado = {modo: 'amb', valor: q.get('amb')};
      else if (nombreCat[q.get('cat')]) estado = {modo: 'cat', valor: q.get('cat')};
      function chips() {
        var lista = estado.modo === 'amb' ? d.ambientes : d.categorias;
        filtros.setAttribute('aria-label', estado.modo === 'amb' ? 'Filtrar por ambiente' : 'Filtrar por tipo de mueble');
        filtros.innerHTML = '<button type="button" data-f="todo">Todo</button>' + lista.map(function (c) {
          return '<button type="button" data-f="' + esc(c.id) + '">' + esc(c.nombre) + '</button>';
        }).join('');
        if (modoBox) modoBox.querySelectorAll('button').forEach(function (b) {
          b.setAttribute('aria-pressed', b.getAttribute('data-modo') === estado.modo ? 'true' : 'false');
        });
      }
      function pintar() {
        var f = estado.valor;
        filtros.querySelectorAll('button').forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-f') === f ? 'true' : 'false'); });
        var lista = d.productos.filter(function (p) {
          if (f === 'todo') return true;
          return estado.modo === 'amb' ? (p.amb || []).indexOf(f) > -1 : p.cat === f;
        });
        var con = lista.filter(function (p) { return p.fotos.length; });
        var sin = lista.filter(function (p) { return !p.fotos.length; });
        grilla.innerHTML = (lista.length ? con.map(tarjeta).join('') : '<p class="vacio">No hay modelos aquí todavía.</p>') +
          (sin.length ? '<div class="aparte"><h3>Sin foto todavía</h3><p class="nota">Trabajos que hacemos y que esta propuesta muestra sin foto, para no usar imágenes ajenas.</p><div class="grilla-sin">' + sin.map(tarjeta).join('') + '</div></div>' : '');
        var cuenta = document.getElementById('cuenta');
        var nombre = estado.modo === 'amb' ? nombreAmb[f] : nombreCat[f];
        if (cuenta) cuenta.textContent = con.length + (con.length === 1 ? ' modelo con foto' : ' modelos con foto') + (sin.length ? ' y ' + sin.length + ' sin foto' : '') + (f === 'todo' ? '' : (estado.modo === 'amb' ? ' para ' : ' en ') + nombre);
        var u = new URL(location.href);
        u.searchParams.delete('cat'); u.searchParams.delete('amb');
        if (f !== 'todo') u.searchParams.set(estado.modo, f);
        history.replaceState(null, '', u);
      }
      filtros.addEventListener('click', function (ev) {
        var b = ev.target.closest('button'); if (!b) return;
        estado.valor = b.getAttribute('data-f');
        pintar();
      });
      if (modoBox) modoBox.addEventListener('click', function (ev) {
        var b = ev.target.closest('button'); if (!b) return;
        var m = b.getAttribute('data-modo');
        if (m === estado.modo) return;
        estado = {modo: m, valor: 'todo'};
        chips(); pintar();
      });
      chips(); pintar();
    }

    /* Ficha de mueble */
    if (ficha) {
      var id = new URLSearchParams(location.search).get('m');
      var p = d.productos.filter(function (x) { return x.id === id; })[0];
      if (!p) {
        document.getElementById('migaNombre').textContent = 'Modelo no encontrado';
        ficha.innerHTML = '<div class="vacio" style="grid-column:1/-1"><h1 style="font-size:32px;margin-bottom:12px">Modelo no encontrado</h1><p><a class="btn" href="catalogo.html">Ver el catálogo</a></p></div>';
        return;
      }
      document.title = p.nombre + ' | Mueblería Bepra';
      document.getElementById('migaNombre').textContent = p.nombre;
      var migaCat = document.getElementById('migaCat');
      migaCat.textContent = nombreCat[p.cat];
      migaCat.href = 'catalogo.html?cat=' + encodeURIComponent(p.cat);
      ficha.innerHTML =
        '<div class="galeria">' + (p.fotos.length ? foto(p.fotos[0], 'alto', '', true) +
          (p.fotos.length > 1 ? '<div class="min">' + p.fotos.slice(1).map(function (x) { return foto(x, '', '', false, true); }).join('') + '</div>' : '')
          : '<div class="panel-sin"><img src="f/logo-bepra.svg" alt="" width="64" height="64"><p>Este modelo todavía no tiene foto en la propuesta.</p><p>Pida por WhatsApp fotos de trabajos como este.</p></div>') +
        '</div>' +
        '<div><h1>' + esc(p.nombre) + '</h1><p class="meta">' + esc(nombreCat[p.cat]) + ' · ref. ' + esc(p.ref) + '</p>' + marca(p) +
        '<p class="lead" style="margin-top:14px">' + esc(p.resumen) + '</p>' +
        '<table class="tabla"><tbody>' +
        '<tr><th scope="row">Medidas</th><td class="pend">' + esc(p.medidas) + '</td></tr>' +
        '<tr><th scope="row">Materiales</th><td class="pend">' + esc(p.material) + '</td></tr>' +
        '<tr><th scope="row">Variantes</th><td class="pend">' + esc(p.variantes) + '</td></tr>' +
        '<tr><th scope="row">Precio</th><td><b>' + esc(p.precio) + '</b></td></tr>' +
        '<tr><th scope="row">Tiempo de entrega</th><td class="pend">' + esc(p.entrega) + '</td></tr>' +
        '</tbody></table>' +
        '<form class="form" id="pedir" novalidate>' +
        '<h2 style="font-size:24px;margin:0">Pedir este modelo</h2>' +
        '<div class="dos"><div class="campo"><label for="pMedida">Medida o tamaño que busca</label><input id="pMedida" name="medida" autocomplete="off" placeholder="Ej.: cama matrimonial, 2 m de largo"></div>' +
        '<div class="campo"><label for="pColor">Color o acabado</label><input id="pColor" name="color" autocomplete="off" placeholder="Ej.: madera clara"></div></div>' +
        '<div class="campo"><label for="pCiudad">Ciudad de entrega</label><input id="pCiudad" name="ciudad" autocomplete="address-level2" placeholder="Ej.: San Cristóbal"></div>' +
        '<div class="campo"><span style="font-size:14px;font-weight:500">Mensaje que se enviará</span><div class="previa" aria-live="polite"></div></div>' +
        '<button class="btn wa" type="submit">' + '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.3-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.9 11.9 0 0 0 4.6 4c1.7.7 2.4.8 3.2.7.5-.1 1.5-.6 1.8-1.2.2-.6.2-1.1.1-1.2l-.4-.2Z"/></svg>Enviar por WhatsApp</button>' +
        '<p class="nota">Se abre WhatsApp con el mensaje listo. Las fotos del espacio se pueden adjuntar en el chat.</p>' +
        '</form></div>';
      var pedir = document.getElementById('pedir');
      armarForm(pedir, function () {
        var l = ['Hola, Bepra. Vi su catálogo y me interesa este modelo:', '- ' + p.nombre + ' (ref. ' + p.ref + ')'];
        var m = val(pedir, 'medida'), c = val(pedir, 'color'), ci = val(pedir, 'ciudad');
        if (m) l.push('- Medida: ' + m);
        if (c) l.push('- Color o acabado: ' + c);
        l.push('- Ciudad de entrega: ' + (ci || ''));
        l.push('¿Me pueden indicar precio y tiempo de entrega?');
        return l;
      });
      var otros = document.getElementById('otros');
      if (otros) {
        otros.innerHTML = d.productos.filter(function (x) { return x.id !== p.id && x.fotos.length; }).sort(function (a, b) { return (b.cat === p.cat) - (a.cat === p.cat); }).slice(0, 3).map(tarjeta).join('');
      }
    }
  }).catch(function () {
    var donde = grilla || ficha;
    if (donde) donde.innerHTML = '<p class="vacio">No se pudo cargar el catálogo. Recargue la página.</p>';
  });
})();
