/* Ficha de Digitaxis: datos publicados y forma de hablar. */
(function () {
  'use strict';
  var C = window.ASISTENTE = {
    nombre: 'Digitaxis', del: 'de Digitaxis', equipo: 'Digitaxis', trato: 'tu', boton: 'Asistente',
    saludo: [{ t: 'Hola. Dime a dónde vas y cuándo, y te dejo el traslado listo para enviar. También respondo sobre tarifas, vehículos y aeropuerto.' }],
    saludo2: 'Hola. ¿A dónde vas y cuándo?',
    menu: ['Pedir un traslado', 'Tarifas a Maiquetía', 'Viajo con mascota', 'Formas de pago']
  };
  C.preparar = function (h) {
    var FIN = new Date(2027, 0, 10), INI = new Date(2026, 11, 10), P = { 'Sedán': 30, 'Camioneta': 35, 'Van': 50 };
    var A = 'Caracas a Maiquetía', B = 'Maiquetía a Caracas';
    function promo() { var t = h.hoy(); return t >= INI && t <= FIN; }
    function mq(d) { return d.ruta === A || d.ruta === B; }
    function paso(r, d) { var a = new Date(); return !!(d && d.fecha && +d.fecha === +new Date(a.getFullYear(), a.getMonth(), a.getDate()) && r.m <= a.getHours() * 60 + a.getMinutes()); }
    function enPromo(d) { return mq(d) && promo() && d.fecha && d.fecha <= FIN; }
    C.temas = [
      { id: 'tarifa', p: 1, k: 'tarifas a maiquetia|tarifa|tarifas|precio|precios|cuanto cuesta|cuanto cobran|cuanto sale|cuanto es|cuanto vale|cuanto me sale|costo|promocion|promo|oferta|descuento',
        r: function () { return [{ t: promo() ? 'Entre Caracas y Maiquetía, ida o vuelta, la promoción de fin de año es: sedán desde $30, camioneta desde $35 y van desde $50. Vale hasta el 10 de enero de 2027.\nLas demás rutas se cotizan por WhatsApp según el recorrido y el vehículo.' : 'La promoción de fin de año ya terminó. Cada traslado se cotiza por WhatsApp según el recorrido y el vehículo.' }]; }, chips: ['Pedir un traslado', 'Vehículos', 'Formas de pago'] },
      { id: 'pago', p: 1, k: 'formas de pago|forma de pago|como se paga|como pago|pagar|zelle|paypal|airtm|pago movil|divisas|efectivo|transferencia|bolivares|tarjeta',
        r: [{ t: 'Puedes pagar con transferencia, pago móvil, divisas, Zelle, PayPal o Airtm.' }] },
      { id: 'horario', p: 1, k: 'horario|atienden|24 horas|de madrugada|madrugada|domingos|feriados|trabajan|navidad|31 de diciembre|ano nuevo|a que hora abren', r: [{ t: 'Digitaxis trabaja las 24 horas, todos los días, también de madrugada.' }] },
      { id: 'mascota', p: 1, k: 'viajo con mascota|mascota|mascotas|perro|gato|perrito|gatito|pet friendly|transportadora', r: [{ t: 'Sí, tu mascota viaja contigo. Avísalo al reservar: qué animal es, su tamaño y si va en transportadora. Las condiciones te las confirma Digitaxis.' }] },
      { id: 'vehiculos', p: 1, k: 'vehiculos|vehiculo|que carros|carros|flota|cuantas personas caben|cuantos caben|capacidad|maletas|equipaje|modelo|sedan|camioneta|una van', r: [{ t: 'Hay sedán para la ciudad y el aeropuerto, camioneta si necesitas más espacio y van para grupos. La capacidad exacta y el modelo te los confirma Digitaxis: pon cuántos viajan y cuántas maletas llevan.' }] },
      { id: 'antes', p: 2, k: 'con cuanto tiempo|cuanto antes|a que hora debo salir|cuantas horas antes|antelacion|terminal|terminales|provisional|maiquetia hoy|aeropuerto cerrado|esta abierto el aeropuerto|sismo|terremoto', r: [{ t: 'Desde el 1 de septiembre de 2026 los vuelos de Maiquetía salen de terminales provisionales. El ministro recomendó llegar tres horas antes si el vuelo es internacional y dos si es nacional. Confirma siempre con tu aerolínea.' }] },
      { id: 'rutas', p: 1, k: 'fuera de caracas|valencia|arturo michelena|la guaira|maracay|interior|a donde llegan|que zonas|cubren|otras ciudades|hacen viajes', r: [{ t: 'Digitaxis hace traslados en toda la Gran Caracas y a los aeropuertos de Maiquetía y Valencia (Arturo Michelena). Para otros destinos, pide la cotización y te dicen.' }] },
      { id: 'empresa', p: 3, manda: 1, k: 'corporativo|empresa|empresas|vip|ejecutivo|ejecutivos|factura|facturan|delegacion', r: function (s) { return [{ t: 'El servicio corporativo se planifica por itinerario, con conductores identificados, vehículos verificados y seguimiento antes, durante y después del traslado. El precio y la facturación se consultan.' }, C.wa('Pedir cotización corporativa', 'Hola. Quiero cotizar un servicio corporativo o VIP con Digitaxis: ' + s)]; } },
      { id: 'seguro', p: 1, k: 'es confiable|confiable|es seguro viajar|conductor|conductores|chofer|seguridad|identificados', r: [{ t: 'Los conductores van identificados y uniformados, y los vehículos están verificados.' }] },
      { id: 'retraso', p: 2, k: 'se retrasa|retraso|vuelo retrasado|atrasa|esperan|tiempo de espera|cancelar la reserva|cancelar mi reserva|cancelacion', r: function (s) { return [{ t: 'Esas condiciones no están publicadas. Pregúntalas antes de reservar y pon el número de vuelo en tu mensaje:' }, C.wa('Preguntarlo por WhatsApp', 'Hola, vengo de la página web y tengo una pregunta: ' + s)]; } },
      { id: 'yaviene', p: 6, k: 'donde viene mi taxi|donde esta mi taxi|no ha llegado|mi conductor|estoy esperando|ya reserve|deje algo|se me quedo|objeto perdido', r: function (s) { return [{ t: 'Desde aquí no puedo ver traslados en curso. Escríbele ya a Digitaxis:' }, C.wa('Escribir a Digitaxis', 'Hola, necesito ayuda con un traslado: ' + s)]; } }
    ];
    C.flujos = {
      traslado: {
        k: 'pedir un traslado|traslado|pasar a buscar|pasan a buscar|buscarme|recoger|recogerme|aeropuerto|vuelo|viajar|reservar|reserva|necesito un taxi|quiero un taxi|taxi|un carro|que me busquen|me buscan|me lleven|me lleve|llevar al aeropuerto|voy a|ir a|ir al|viaje a|a maiquetia|al aeropuerto|desde maiquetia|cotizar|quiero cotizar',
        pasos: [
          { id: 'ruta', etiqueta: 'Recorrido', limpia: ['origen', 'destino', 'zona', 'vuelo'], q: '¿Qué recorrido necesitas?', chips: [A, B, 'Otro recorrido'],
            pre: function (s) { var n = h.norm(s); if (/valencia|michelena|maracay/.test(n)) return { v: 'Otro recorrido' }; if (/(desde|de|en) (el aeropuerto|maiquetia)|(llego|llegando|aterrizo|regreso)\b/.test(n) && /maiquetia|aeropuerto|llego|aterrizo/.test(n)) return { v: B }; if (/maiquetia|aeropuerto|vuelo/.test(n)) return { v: A }; return null; },
            lee: function (s) { var n = h.norm(s); if (n === h.norm(A)) return { v: A }; if (n === h.norm(B)) return { v: B }; if (/^otro/.test(n)) return { v: 'Otro recorrido' }; return this.pre(s) || (/ a | al |ciudad|caracas/.test(' ' + n + ' ') ? { v: 'Otro recorrido' } : null); } },
          { id: 'origen', etiqueta: 'Salida', texto: 1, si: function (d) { return d.ruta === 'Otro recorrido'; }, q: '¿Desde dónde sales?', lee: h.libre },
          { id: 'destino', etiqueta: 'Destino', texto: 1, si: function (d) { return d.ruta === 'Otro recorrido'; }, q: '¿A dónde vas?', lee: h.libre },
          { id: 'zona', etiqueta: 'Zona', texto: 1, si: mq, q: function (d) { return d.ruta === A ? '¿En qué zona de Caracas te buscan?' : '¿A qué zona de Caracas vas?'; }, lee: h.libre },
          { id: 'vuelo', etiqueta: 'Vuelo', si: mq, q: '¿El vuelo es nacional o internacional?', chips: ['Nacional', 'Internacional', 'No es por un vuelo'], pre: h.opcion([['Nacional', 'vuelo nacional'], ['Internacional', 'vuelo internacional|internacional']]), lee: h.opcion([['Nacional', 'nacional'], ['Internacional', 'internacional|exterior'], ['No es por un vuelo', 'no es|ninguno|no vuelo']]) },
          { id: 'fecha', etiqueta: 'Fecha', q: '¿Qué día?', chips: ['Hoy', 'Mañana', 'Pasado mañana'], pre: h.fecha, lee: h.fecha, ver: h.largo, ayuda: 'Escríbelo como «28 de diciembre» o «el viernes».' },
          { id: 'hora', etiqueta: 'Hora', pre: function (s, d) { var r = h.hora(s); return r && r.v && !paso(r, d) ? r : null; }, lee: function (s, d) { var r = h.hora(s); return r && r.v && paso(r, d) ? { e: 'Esa hora de hoy ya pasó. Dime otra.' } : r; }, ayuda: 'Escríbela como «5:30 a. m.».', q: function (d) { return '¿A qué hora te buscan?' + (d.ruta === A && d.vuelo !== 'No es por un vuelo' ? ' Cuenta con llegar ' + (d.vuelo === 'Internacional' ? 'tres' : 'dos') + ' horas antes del vuelo, más el camino.' : ''); } },
          { id: 'personas', etiqueta: 'Pasajeros', q: '¿Cuántas personas viajan?', chips: ['1', '2', '3', '4'], pre: h.personas, lee: function (s) { return h.personas(s, true); }, ayuda: 'Escríbelo con un número.' },
          { id: 'carro', etiqueta: 'Vehículo', limpia: [], q: function (d) { return '¿Qué vehículo prefieres?' + (enPromo(d) ? ' Con la promoción: sedán desde $30, camioneta desde $35, van desde $50.' : ''); }, chips: ['Sedán', 'Camioneta', 'Van', 'Que me recomienden'],
            pre: h.opcion([['Sedán', 'sedan'], ['Camioneta', 'camioneta'], ['Van', 'una van|en van|la van']]), lee: h.opcion([['Sedán', 'sedan|carro|normal'], ['Camioneta', 'camioneta'], ['Van', 'van|grande'], ['Que me recomienden', 'recomienden|no se|cualquiera|el que sea']]) },
          { id: 'mascota', etiqueta: 'Mascota', q: '¿Llevas mascota?', chips: ['No', 'Sí, un perro', 'Sí, un gato'], pre: function (s) { var n = h.norm(s), m = /\b(perr\w+|gat\w+|mascotas?)\b/.exec(n); return m ? { v: /\b(sin|no llevo|no tengo)\b/.test(n) ? 'No' : 'Sí, ' + (m[1][0] === 'm' ? 'llevo mascota' : m[1][0] === 'p' ? 'un perro' : 'un gato') } : null; },
            lee: function (s) { return /^(no|ninguna|sin)\b/.test(h.norm(s)) ? { v: 'No' } : /^si\b/.test(h.norm(s)) || /perr|gat|mascota|ave|loro|conejo/.test(h.norm(s)) ? h.libre(s) : null; } },
          { id: 'nombre', etiqueta: 'Nombre', texto: 1, q: '¿A nombre de quién?', salta: 'Prefiero no decirlo', chips: ['Prefiero no decirlo'], lee: h.nombre }
        ],
        nota: function (d) { return enPromo(d) && P[d.carro] ? 'Precio publicado para ese recorrido: desde $' + P[d.carro] + '. El final te lo confirma Digitaxis.' : 'Este traslado se cotiza: Digitaxis te da el precio por WhatsApp.'; },
        mensaje: function (d) {
          var l = ['Hola. Quiero reservar un traslado:'];
          l.push('- Recorrido: ' + (d.ruta === A ? d.zona + ' (Caracas) al Aeropuerto de Maiquetía' : d.ruta === B ? 'Aeropuerto de Maiquetía a ' + d.zona + ' (Caracas)' : d.origen + ' a ' + d.destino));
          if (d.vuelo && d.vuelo !== 'No es por un vuelo') l.push('- Vuelo: ' + d.vuelo.toLowerCase());
          l.push('- Fecha: ' + h.largo(d.fecha), '- Hora: ' + d.hora, '- Pasajeros: ' + d.personas, '- Vehículo: ' + (d.carro === 'Que me recomienden' ? 'el que me recomienden' : d.carro), '- Mascota: ' + d.mascota);
          if (d.nombre) l.push('- Nombre: ' + d.nombre);
          l.push('¿Me confirman disponibilidad y precio?');
          return l.join('\n');
        }
      }
    };
  };
})();
