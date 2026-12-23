/* Asistente de ejemplo: responde con la información publicada del negocio y arma
 * el mensaje de WhatsApp. Sin inteligencia artificial, sin claves y sin guardar nada.
 *
 * Los datos y la forma de hablar de cada negocio están en asistente-datos.js:
 *   temas:  { k: 'palabras|frases que lo activan', r: respuesta, chips: [...], p: prioridad (6 = siempre primero),
 *             manda: 1 si gana a un flujo, solo: 1 si nunca se junta con otra respuesta }
 *   flujos: { k: ..., pasos: [{ id, etiqueta, q, chips, lee, si, pre }], mensaje: fn(d) }
 * Reglas fijas: si un dato no está publicado lo dice y pasa la pregunta a una persona;
 * nunca confirma una cita, una fecha ni un precio.
 */
(function () {
  'use strict';
  var C = window.ASISTENTE;
  if (!C || !document.body.classList) return;

  var DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
  var MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
  var NUM = { un: 1, una: 1, uno: 1, dos: 2, tres: 3, cuatro: 4, cinco: 5, seis: 6, siete: 7, ocho: 8, nueve: 9, diez: 10, once: 11, doce: 12, quince: 15, veinte: 20, treinta: 30, cincuenta: 50, cien: 100, doscientos: 200, trescientos: 300 };
  var usted = C.trato === 'usted';
  function T(tu, ud) { return usted ? ud : tu; }

  /* ---------- Leer lo que escribe la persona ---------- */
  function norm(s) {
    return String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .replace(/([ap])\s?\.\s?m\b\.?/g, '$1m').replace(/(\d)([:\/\-.])(?=\d)/g, '$1$2').replace(/[^a-z0-9:\/\-. ]+/g, ' ')
      .replace(/[.\-:\/](?!\d)/g, ' ').replace(/(^|\s)[.\-:\/]+/g, ' ').replace(/\s+/g, ' ').trim();
  }
  function lev(a, b) {
    if (Math.abs(a.length - b.length) > 2) return 9;
    var p = [], i, j, q;
    for (j = 0; j <= b.length; j++) p[j] = j;
    for (i = 1; i <= a.length; i++) {
      q = [i];
      for (j = 1; j <= b.length; j++) q[j] = Math.min(p[j] + 1, q[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      p = q;
    }
    return p[b.length];
  }
  var vocab = {};
  'cuanto cuando cuantos cuantas donde como quien tienen tiene pueden puede puedo quiero necesito pasar pagar buscar llevar manana tarde noche persona personas gracias entrada entradas'.split(' ').forEach(function (w) { vocab[w] = 1; });
  function igual(w, t) {
    if (w === t || w === t + 's' || w === t + 'es' || t === w + 's') return true;
    if (t.slice(-1) === '*') return w.indexOf(t.slice(0, -1)) === 0;
    if (vocab[w] || t.length < 5 || w[0] !== t[0] && t.length < 8) return false;
    return lev(w, t) <= (t.length >= 8 ? 2 : 1);
  }
  function puntos(ws, k) {
    var total = 0;
    k.forEach(function (t) {
      for (var i = 0; i + t.length <= ws.length; i++) {
        var ok = true;
        for (var j = 0; j < t.length; j++) if (!igual(ws[i + j], t[j])) { ok = false; break; }
        if (ok) { total += t.length * t.length; break; }
      }
    });
    return total;
  }
  function claves(s) {
    return s.split('|').map(function (t) {
      return t.trim().split(' ').map(function (w) { vocab[w.replace('*', '')] = 1; return w; });
    });
  }

  function hoy() {
    var m = /[?&]hoy=(\d{4})-(\d{2})-(\d{2})/.exec(location.search);
    var d = m ? new Date(+m[1], +m[2] - 1, +m[3]) : new Date();
    return new Date(d.getFullYear(), d.getMonth(), d.getDate());
  }
  function mas(d, n) { return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n); }
  function largo(d) { return DIAS[d.getDay()] + ' ' + d.getDate() + ' de ' + MESES[d.getMonth()] + ' de ' + d.getFullYear(); }

  /* Devuelve {v: Date}, {e: 'por qué no sirve'} o null si no hay una fecha */
  function fecha(s) {
    var n = norm(s).replace(/\b(de|en|por) la (manana|tarde|noche|madrugada)\b/g, ' '), h = hoy(), m, d, mes, a;
    var limpios = MESES.map(function (x) { return norm(x); });
    m = new RegExp('\\b(\\d{1,2})(?:ro)? (?:de )?(' + limpios.join('|') + '|setiembre)(?: (?:de |del )?(\\d{4}))?').exec(n);
    if (m) { d = +m[1]; mes = m[2] === 'setiembre' ? 8 : limpios.indexOf(m[2]); a = m[3]; }
    else if ((m = /\b(\d{1,2})[\/-](\d{1,2})(?:[\/-](\d{4}|\d{2}))?\b/.exec(n))) { d = +m[1]; mes = +m[2] - 1; a = m[3] && (m[3].length === 2 ? '20' + m[3] : m[3]); }
    if (m) {
      var y = a ? +a : h.getFullYear(), f = new Date(y, mes, d);
      if (mes > 11 || f.getMonth() !== mes || f.getDate() !== d) return { e: 'Ese día no existe en el calendario.' };
      if (f < h) { if (a) return { e: 'Esa fecha ya pasó.' }; f = new Date(y + 1, mes, d); }
      return { v: f };
    }
    if (/\bpasado manana\b/.test(n)) return { v: mas(h, 2) };
    if (/\bmanana\b/.test(n)) return { v: mas(h, 1) };
    if (/\bhoy\b/.test(n)) return { v: h };
    for (var i = 0; i < 7; i++) if (new RegExp('\\b' + norm(DIAS[i]) + '\\b').test(n)) return { v: mas(h, ((i - h.getDay() + 7) % 7) || 7) };
    return null;
  }

  /* Devuelve {v: '5:30 a. m.'}, {e: ...} o null. «a las 5» a secas pide aclarar. */
  function hora(s) {
    var n = norm(s);
    if (/\bmedianoche\b/.test(n)) return { v: '12:00 a. m. (medianoche)' };
    if (/\bmediodia\b/.test(n)) return { v: '12:00 p. m. (mediodía)' };
    var m = /(?:^|\b(?:las?|tipo) )?\b(\d{1,2})(?:[:.](\d{2}))?( y media| y cuarto)?\s?(am|pm|a m|p m|(?:de|en|por) la (?:manana|madrugada|tarde|noche))\b/.exec(n);
    var suf = m && m[4], solo;
    if (!m) { m = /\b(?:las?|tipo) (\d{1,2})(?:[:.](\d{2}))?( y media| y cuarto)?\b/.exec(n) || /\b(\d{1,2}):(\d{2})\b/.exec(n) || (/^\d{1,2}$/.test(n) ? [n, n] : null); solo = true; }
    if (!m) return null;
    var h = +m[1], min = m[2] || (m[3] === ' y media' ? '30' : m[3] === ' y cuarto' ? '15' : '00');
    if (h > 23 || +min > 59) return { e: 'Esa hora no existe.' };
    var tarde;
    if (h > 12 || h === 0) tarde = h > 12;
    else if (solo && m[1].length === 2 && m[1][0] === '0') tarde = false;
    else if (solo) return { e: '¿De la mañana o de la tarde?', chips: [h + ':' + min + ' a. m.', h + ':' + min + ' p. m.'] };
    else tarde = /p ?m|tarde|noche/.test(suf);
    if (/noche/.test(suf || '') && h === 12) tarde = false;
    return { m: (h % 12 + (tarde ? 12 : 0)) * 60 + +min, v: (h % 12 || 12) + ':' + min + ' ' + (tarde ? 'p. m.' : 'a. m.') };
  }
  function cifra(w) { return /^\d+$/.test(w) ? +w : NUM[w]; }
  /* Personas nombradas en una frase; con solo=true acepta también un número suelto */
  function personas(s, solo) {
    solo = solo === true;
    var n = norm(s), t = 0, m, re = /\b(\w+) (?:personas?|pasajeros?|adultos?|ninos?|ninas?|invitados?|bebes?)\b/g;
    var r = /\b(\d+) (?:a|y|o) (\d+)\b/.exec(n);
    if (r && +r[2] > +r[1]) return { v: r[1] + ' a ' + r[2], n: +r[2] };
    while ((m = re.exec(n))) t += cifra(m[1]) || 0;
    if (!t && (m = /\bsomos (\w+)\b/.exec(n))) t = cifra(m[1]) || 0;
    if (!t && solo) {
      if (/\b(solo yo|yo sol[oa]|nada mas yo)\b/.test(n)) t = 1;
      else if ((m = n.split(' ').map(cifra).filter(function (x) { return x !== undefined; })).length) t = m[0];
      if (t === 0 && m && m.length) return { e: 'Tiene que ser al menos una persona.' };
    }
    return t ? { v: String(t), n: t } : null;
  }
  function libre(s) { var v = String(s).replace(/https?:\S+/g, '').replace(/\s+/g, ' ').trim().slice(0, 120); return v ? { v: v } : null; }
  function nombre(s) {
    var v = libre(String(s).replace(/^\s*(hola[,. ]*)?(me llamo|mi nombre es|soy|a nombre de)\s+/i, '').replace(/[.!]+$/, ''));
    return v && /[a-záéíóúñ]/i.test(v.v) ? { v: v.v.slice(0, 60) } : { e: T('Escríbeme solo tu nombre.', 'Escríbame solo su nombre.') };
  }
  /* Elige una opción por palabras: opcion([['Sedán','sedan|carro'], ...]) */
  function opcion(lista) {
    var L = lista.map(function (o) { return [o[0], claves(o[1] || norm(o[0]))]; });
    return function (s) {
      var ws = norm(s).split(' '), mejor = null, max = 0;
      L.forEach(function (o) { var p = norm(s) === norm(o[0]) ? 99 : puntos(ws, o[1]); if (p > max) { max = p; mejor = o[0]; } });
      return mejor ? { v: mejor } : null;
    };
  }
  C.preparar({ T: T, norm: norm, hoy: hoy, largo: largo, fecha: fecha, hora: hora, personas: personas, libre: libre, nombre: nombre, opcion: opcion, mas: mas });

  /* ---------- Temas comunes a todos ---------- */
  var equipo = C.equipo;
  var comunes = [
    { id: 'persona', p: 6, k: 'hablar con una persona|hablar con alguien|persona real|un humano|asesor|asesora|que me llamen|hablar con ustedes|atencion humana|me atienda alguien',
      r: function () { return [{ t: T('Claro. Te dejo el mensaje abierto para que te atienda ', 'Claro. Le dejo el mensaje abierto para que le atienda ') + equipo + '.' }, wa('Escribir por WhatsApp', 'Hola, vengo de la página web y quiero hablar con una persona.')]; } },
    { id: 'queja', p: 6, k: 'queja|reclamo|reclamar|mala atencion|mal servicio|pesimo|estafa|me dejaron|no me respondieron|no me responden|no llego|devolucion|reembolso|molesto|molesta|denuncia|quede esperando',
      r: function (s) { return [{ t: T('Lamento lo que pasó. Eso lo tiene que ver una persona, no un asistente automático. Te dejo el mensaje listo para ', 'Lamento lo que pasó. Eso lo tiene que ver una persona, no un asistente automático. Le dejo el mensaje listo para ') + equipo + '.' }, wa('Contar lo que pasó', 'Hola, quiero hacer un reclamo: ' + s)]; } },
    { id: 'robot', p: 3, k: 'eres un robot|eres robot|es un robot|un bot|eres una persona|eres humano|eres real|inteligencia artificial|quien eres|con quien hablo|eres una ia',
      r: function () { return [{ t: 'Soy un asistente automático de ejemplo. Respondo solo con la información publicada ' + C.del + ' y preparo ' + T('tu', 'su') + ' mensaje de WhatsApp. No confirmo nada: eso lo hace ' + equipo + '.' }]; } },
    { id: 'datos', p: 2, k: 'guardan mis datos|privacidad|mis datos|es seguro',
      r: function () { return [{ t: 'Este chat no guarda nada. Lo que ' + T('escribes', 'escribe') + ' se queda en esta página y solo sale si ' + T('envías', 'envía') + ' el mensaje de WhatsApp.' }]; } },
    { id: 'gracias', k: 'gracias|muchas gracias|perfecto|excelente|chevere|ok|vale|listo', r: function () { return [{ t: T('Con gusto. ¿Te ayudo con algo más?', 'Con gusto. ¿Le ayudo con algo más?') }]; } },
    { id: 'adios', k: 'chao|adios|hasta luego|nos vemos|bye|no mas nada|eso es todo', r: function () { return [{ t: T('Gracias por escribir. Aquí sigo si necesitas algo.', 'Gracias por escribir. Aquí sigo si necesita algo.') }]; } },
    { id: 'saludo', k: 'hola|buenas|buenos dias|buen dia|buenas tardes|buenas noches|que tal|epa|saludos', r: function () { return [{ t: C.saludo2 }]; } }
  ];
  var DEBIL = { gracias: 1, adios: 1, saludo: 1 };
  var temas = C.temas.concat(comunes);
  temas.forEach(function (t) { t.K = claves(t.k); });
  Object.keys(C.flujos).forEach(function (id) { var f = C.flujos[id]; f.id = id; f.K = f.k ? claves(f.k) : []; });

  function buscar(s) {
    var ws = norm(s).split(' '), hay = [];
    temas.forEach(function (t) { var p = puntos(ws, t.K); if (p) hay.push({ t: t, p: DEBIL[t.id] ? 0.1 : p + (t.p || 0) }); });
    hay.sort(function (a, b) { return b.p - a.p; });
    var fl = null, max = 0;
    Object.keys(C.flujos).forEach(function (id) { var p = puntos(ws, C.flujos[id].K); if (p > max) { max = p; fl = C.flujos[id]; } });
    return { temas: hay, flujo: fl, pf: max };
  }

  /* ---------- Ventana ---------- */
  function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  function wa(texto, msj) { return { wa: texto, href: 'https://wa.me/?text=' + encodeURIComponent(msj) }; }
  C.wa = wa;

  var boton = el('button', 'as-boton'); boton.type = 'button';
  boton.setAttribute('aria-haspopup', 'dialog'); boton.setAttribute('aria-expanded', 'false');
  boton.innerHTML = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M4 5h16v11H10l-5 4v-4H4z"/></svg>';
  boton.appendChild(el('span', '', C.boton));
  var caja = el('div', 'as-caja'); caja.hidden = true; caja.tabIndex = -1;
  caja.setAttribute('role', 'dialog'); caja.setAttribute('aria-label', 'Asistente de ejemplo ' + C.del);
  var cab = el('div', 'as-cab'), tit = el('div', 'as-tit');
  tit.appendChild(el('p', 'as-nombre', C.nombre)); tit.appendChild(el('p', 'as-sub', 'Asistente de ejemplo'));
  var cerrar = el('button', 'as-cerrar', 'Cerrar'); cerrar.type = 'button'; cerrar.setAttribute('aria-label', 'Cerrar el asistente');
  cab.appendChild(tit); cab.appendChild(cerrar);
  var log = el('div', 'as-log'); log.setAttribute('role', 'log'); log.setAttribute('aria-label', 'Conversación'); log.tabIndex = 0;
  var chips = el('div', 'as-chips'); chips.setAttribute('role', 'group'); chips.setAttribute('aria-label', 'Respuestas rápidas');
  var form = el('form', 'as-form'); form.noValidate = true;
  var campo = el('input', 'as-campo'); campo.type = 'text'; campo.maxLength = 300; campo.autocomplete = 'off'; campo.id = 'as-campo';
  campo.placeholder = T('Escribe tu pregunta', 'Escriba su pregunta'); campo.setAttribute('aria-label', T('Escribe tu pregunta', 'Escriba su pregunta')); campo.setAttribute('enterkeyhint', 'send');
  var enviar = el('button', 'as-enviar', 'Enviar'); enviar.type = 'submit';
  form.appendChild(campo); form.appendChild(enviar);
  var pie = el('p', 'as-pie', 'Respuestas automáticas con la información publicada. No guarda datos ni confirma nada.');
  [cab, log, chips, form, pie].forEach(function (x) { caja.appendChild(x); });
  document.body.appendChild(boton); document.body.appendChild(caja);

  var ultimo = null, previo = '', flujo = null, empezado = false, tapados = [];
  function bajar() { log.scrollTop = Math.min(log.scrollHeight, ultimo ? ultimo.offsetTop - 12 : 0); }
  function decir(partes) {
    partes.forEach(function (p) {
      if (p.t) {
        var b = el('div', 'as-msj as-el');
        p.t.split('\n').forEach(function (l) { b.appendChild(el('p', '', l)); });
        if (p.resumen) { var dl = el('dl', 'as-resumen'); p.resumen.forEach(function (r) { dl.appendChild(el('dt', '', r[0])); dl.appendChild(el('dd', '', r[1])); }); b.appendChild(dl); }
        log.appendChild(b);
      }
      if (p.wa || p.ir) {
        var a = el('a', p.wa ? 'as-wa' : 'as-ir', p.wa || p.ir); a.href = p.href;
        if (/^https?:/.test(p.href)) { a.target = '_blank'; a.rel = 'noopener'; }
        else a.addEventListener('click', function () { cierra(true); });
        log.appendChild(a);
      }
    });
    bajar();
  }
  function poner(lista) {
    chips.textContent = '';
    (lista || []).forEach(function (c) {
      var b = el('button', 'as-chip', c); b.type = 'button';
      b.addEventListener('click', function () { recibir(c, true); }); chips.appendChild(b);
    });
    chips.hidden = !(lista && lista.length);
    bajar();
  }
  function menu() { return typeof C.menu === 'function' ? C.menu() : C.menu; }

  /* ---------- Flujos ---------- */
  function aplica(p, d) { return !p.si || p.si(d); }
  function pendiente() { return flujo.f.pasos.filter(function (p) { return aplica(p, flujo.d) && flujo.d[p.id] === undefined; })[0]; }
  function datos() { var o = {}; flujo.f.pasos.forEach(function (p) { if (aplica(p, flujo.d) && flujo.d[p.id] != null) o[p.id] = flujo.d[p.id]; }); return o; }
  function val(x, d) { return typeof x === 'function' ? x(d) : x; }
  function preguntar(antes, anotado) {
    var p = pendiente();
    if (p) {
      flujo.paso = p;
      decir([].concat(antes || anotado ? [{ t: antes || 'Anoté:', resumen: anotado }] : [], [{ t: val(p.q, flujo.d) }]));
      poner((val(p.chips, flujo.d) || []).concat(['Cancelar']));
      return;
    }
    flujo.paso = null; flujo.fin = true;
    var d = datos(), r = [];
    flujo.f.pasos.forEach(function (x) { if (d[x.id] !== undefined) r.push([x.etiqueta, x.ver ? x.ver(d[x.id], d) : d[x.id]]); });
    var nota = flujo.f.nota ? flujo.f.nota(d) : '';
    decir([{ t: T('Esto es lo que enviarías:', 'Esto es lo que enviaría:'), resumen: r }, { t: (nota ? nota + '\n' : '') + 'Nada queda confirmado hasta que ' + equipo + T(' te responda.', ' le responda.') }, wa('Abrir WhatsApp con el mensaje', flujo.f.mensaje(d))]);
    poner(['Cambiar un dato', 'Empezar de nuevo', 'Tengo otra pregunta']);
    log.scrollTop = log.scrollHeight; /* el botón de WhatsApp queda a la vista */
  }
  function iniciar(f, s, antes) {
    flujo = { f: f, d: {}, paso: null, fin: false };
    var an = [];
    if (s) f.pasos.forEach(function (p) {
      if (!p.pre || !aplica(p, flujo.d)) return;
      var r = p.pre(s, flujo.d); if (r && r.v !== undefined) { flujo.d[p.id] = r.v; an.push([p.etiqueta, p.ver ? p.ver(r.v, flujo.d) : r.v]); }
    });
    preguntar(antes, an.length ? an : null);
  }
  C.iniciar = function (f, s, antes) { iniciar(f, s === undefined ? previo : s, antes); };

  function esPregunta(s) { return /[?¿]/.test(s) || /^(que|cual|cuanto|cuantos|cuantas|donde|cuando|como|quien|tienen|hay|aceptan|hacen|puedo|se puede|atienden|trabajan|incluye)\b/.test(norm(s)); }
  function contestar(b, s) {
    var lista = b.temas.filter(function (x) { return !DEBIL[x.t.id]; });
    if (!lista.length) lista = b.temas.slice(0, 1);
    var usa = [lista[0]];
    if (lista[1] && (lista[0].t.p || 0) < 6 && !lista[0].t.solo && !lista[1].t.solo && (lista[1].p >= 4 || lista[1].p >= lista[0].p / 2) && (/ y | e |,|\?.*\?/.test(s))) usa.push(lista[1]);
    usa.forEach(function (x) { decir(val(x.t.r, s)); });
    return usa[0].t;
  }
  function noSe(s) {
    decir([{ t: T('Eso no aparece en la información publicada y prefiero no inventarlo. Te lo puede responder ', 'Eso no aparece en la información publicada y prefiero no inventarlo. Se lo puede responder ') + equipo + ':' }, wa('Preguntarlo por WhatsApp', 'Hola, vengo de la página web y tengo una pregunta: ' + s)]);
  }

  function enFlujo(s, chip) {
    var n = norm(s), p = flujo.paso, r;
    if (/^(cancelar|cancela|salir|ya no|olvidalo|dejalo)\b/.test(n)) { flujo = null; decir([{ t: 'Listo, lo dejamos hasta aquí. No se envió nada.' }]); poner(menu()); return true; }
    if (/^(empezar de nuevo|empezar otra vez|reiniciar)\b/.test(n)) { iniciar(flujo.f); return true; }
    if (flujo.fin) {
      if (n === 'tengo otra pregunta') { flujo = null; decir([{ t: T('Dime, ¿qué necesitas saber?', 'Dígame, ¿qué necesita saber?') }]); poner(menu()); return true; }
      var pasos = flujo.f.pasos.filter(function (x) { return aplica(x, flujo.d); });
      if (/^(cambiar un dato|cambiar|corregir|me equivoque)$/.test(n)) { flujo.cambia = true; decir([{ t: T('¿Qué quieres cambiar?', '¿Qué quiere cambiar?') }]); poner(pasos.map(function (x) { return x.etiqueta; })); return true; }
      if (flujo.cambia || /\b(cambi|corrig|corrij|equivoq)/.test(n)) {
        var cual = pasos.filter(function (x) { return n.indexOf(norm(x.etiqueta)) >= 0; })[0];
        if (cual) { flujo.cambia = false; flujo.fin = false; delete flujo.d[cual.id]; if (cual.limpia) cual.limpia.forEach(function (i) { delete flujo.d[i]; });
          preguntar(); return true; }
      }
      flujo.cambia = false;
      return false;
    }
    if (/^(atras|volver|anterior)$/.test(n)) {
      var hechos = flujo.f.pasos.filter(function (x) { return aplica(x, flujo.d) && flujo.d[x.id] !== undefined && flujo.f.pasos.indexOf(x) < flujo.f.pasos.indexOf(p); });
      if (hechos.length) delete flujo.d[hechos[hechos.length - 1].id];
      preguntar(); return true;
    }
    var opciones = val(p.chips, flujo.d) || [];
    if (p.salta && (norm(p.salta) === n || /^(no se|aun no se|todavia no se|no estoy segur[oa]|omitir|saltar|ninguno|prefiero no)\b/.test(n))) { flujo.d[p.id] = null; preguntar(); return true; }
    var b = chip ? null : buscar(s);
    if (b && b.temas[0] && (b.temas[0].t.p || 0) >= 6) { contestar(b, s); decir([{ t: T('Si quieres seguir con lo de antes: ', 'Si quiere seguir con lo de antes: ') + val(p.q, flujo.d) }]); return true; }
    if (b && esPregunta(s) && !(p.lee(s) || {}).v) {
      if (b.temas[0] && !DEBIL[b.temas[0].t.id]) contestar(b, s); else noSe(s);
      decir([{ t: 'Seguimos. ' + val(p.q, flujo.d) }]); return true;
    }
    if (b && esPregunta(s) && b.temas[0] && !DEBIL[b.temas[0].t.id] && p.texto) { contestar(b, s); decir([{ t: 'Seguimos. ' + val(p.q, flujo.d) }]); return true; }
    r = p.lee(s, flujo.d);
    if (r && r.v !== undefined) { flujo.d[p.id] = r.v; preguntar(r.nota); return true; }
    if (r && r.e) { decir([{ t: r.e }]); if (r.chips) poner(r.chips.concat(['Cancelar'])); return true; }
    if (b && b.temas[0] && !DEBIL[b.temas[0].t.id]) { contestar(b, s); decir([{ t: 'Seguimos. ' + val(p.q, flujo.d) }]); return true; }
    decir([{ t: (p.ayuda || T('No te entendí. ', 'No le entendí. ') + (opciones.length ? T('Puedes tocar una de las opciones.', 'Puede tocar una de las opciones.') : '')).trim() + '\n' + val(p.q, flujo.d) }]);
    return true;
  }

  function recibir(s, chip) {
    s = String(s).replace(/\s+/g, ' ').trim();
    if (!s) return;
    var y = el('div', 'as-msj as-yo'); y.appendChild(el('span', 'as-sr', T('Tú: ', 'Usted: '))); y.appendChild(document.createTextNode(s));
    log.appendChild(y); ultimo = y;
    if (chip) (tactil ? caja : campo).focus({ preventScroll: true });
    if (flujo && enFlujo(s, chip)) { previo = ''; return; }
    if (!chip) setTimeout(function () { previo = s; }, 0);
    var acc = C.acciones && C.acciones[s];
    if (acc) { acc(); return; }
    var b = buscar(s), t0 = b.temas[0], info = t0 && !DEBIL[t0.t.id];
    if (info && (t0.t.p || 0) >= 6) { contestar(b, s); flujo = null; poner(menu()); return; }
    if (b.flujo && !(info && t0.t.manda) && (!info || t0.t.id !== 'robot') && (!info || b.pf >= t0.p || !esPregunta(s) || /\b(quiero|necesito|reserv\w+|agendar|cotizar)\b/.test(norm(s)))) {
      if (info && esPregunta(s) && !t0.t.solo) contestar(b, s);
      iniciar(b.flujo, chip && previo ? previo + ' . ' + s : s); return;
    }
    flujo = null;
    if (t0 && (info || norm(s).split(' ').length <= 6)) { var t = contestar(b, s); if (!flujo) poner(t.chips ? val(t.chips, s) : menu()); return; }
    noSe(s); poner(menu());
  }

  /* ---------- Abrir y cerrar ---------- */
  var tactil = window.matchMedia && matchMedia('(hover: none)').matches;
  function abre() {
    if (!empezado) { empezado = true; decir(val(C.saludo)); poner(menu()); log.scrollTop = 0; }
    caja.hidden = false; document.documentElement.classList.add('as-abierto');
    boton.setAttribute('aria-expanded', 'true');
    if (window.innerWidth < 600) {
      caja.setAttribute('aria-modal', 'true');
      tapados = [].filter.call(document.body.children, function (x) { return x !== caja && !x.inert && !/^(SCRIPT|STYLE)$/.test(x.tagName); });
      tapados.forEach(function (x) { x.inert = true; });
    }
    (tactil ? caja : campo).focus({ preventScroll: true });
  }
  function cierra(sinFoco) {
    caja.hidden = true; document.documentElement.classList.remove('as-abierto');
    caja.removeAttribute('aria-modal'); tapados.forEach(function (x) { x.inert = false; }); tapados = [];
    boton.setAttribute('aria-expanded', 'false'); if (sinFoco !== true) boton.focus({ preventScroll: true });
  }
  boton.addEventListener('click', abre);
  cerrar.addEventListener('click', cierra);
  caja.addEventListener('keydown', function (e) { if (e.key === 'Escape') { e.stopPropagation(); cierra(); } });
  form.addEventListener('submit', function (e) { e.preventDefault(); var v = campo.value; campo.value = ''; recibir(v); });
})();
