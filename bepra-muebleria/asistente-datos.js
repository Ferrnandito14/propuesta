/* Ficha de Mueblería Bepra: datos publicados y forma de hablar (trato de usted). */
(function () {
  'use strict';
  var M = [
    ['BEP-01', 'Juego de cuarto', 'Dormitorio', 'mueble-juego-de-cuarto.html', 'juego de cuarto|cama|cabecera|comoda|mesa de noche'],
    ['BEP-08', 'Clóset a medida', 'Dormitorio', 'mueble-closet-a-medida.html', 'closet|armario|vestier'],
    ['BEP-02', 'Sofá modular con mesa de centro', 'Sala', 'mueble-sofa-modular.html', 'modular|sofa en l|esquinero'],
    ['BEP-03', 'Juego de sala blanco', 'Sala', 'mueble-juego-de-sala-blanco.html', 'juego de sala|juego de recibo'],
    ['BEP-04', 'Sofá blanco con detalles dorados', 'Sala', 'mueble-sofa-detalles-dorados.html', 'dorado|dorados|detalles dorados'],
    ['BEP-05', 'Sofá curvo', 'Sala', 'mueble-sofa-curvo.html', 'curvo|sofa curvo|sofa verde'],
    ['BEP-07', 'Mesas de comedor', 'Comedor', 'mueble-mesas-de-comedor.html', 'mesa de comedor|mesas de comedor'],
    ['BEP-13', 'Comedor de base estriada', 'Comedor', 'mueble-comedor-base-estriada.html', 'estriada|estriado|base estriada'],
    ['BEP-14', 'Silla de cedro macizo', 'Comedor', 'mueble-silla-cedro.html', 'silla|sillas|cedro'],
    ['BEP-09', 'Cocina y mesón', 'Cocina', 'mueble-cocina-y-meson.html', 'cocina|meson|cocina empotrada']
  ];
  function lista() { try { var l = JSON.parse(localStorage.getItem('bepra-lista')); return Array.isArray(l) ? l : []; } catch (e) { return []; } }
  var f = document.getElementById('pedir'), ref = f && f.getAttribute('data-ref'), actual = M.filter(function (m) { return m[0] === ref; })[0];
  var C = window.ASISTENTE = {
    nombre: 'Mueblería Bepra', del: 'de Bepra', equipo: 'el equipo de Bepra', trato: 'usted', boton: 'Asistente',
    saludo: [{ t: actual ? 'Buenas. Veo que está mirando: ' + actual[1] + ' (' + actual[0] + '). ¿Quiere que le prepare el mensaje para pedir precio y medidas?' : 'Buenas. Le ayudo a encontrar el mueble para su espacio, o a pedir uno a medida. ¿Qué está buscando?' }],
    saludo2: 'Buenas. ¿Qué mueble está buscando?',
    menu: function () { return [].concat(actual ? ['Cotizar este mueble'] : [], lista().length ? ['Cotizar mi lista'] : [], ['Ayúdeme a elegir', 'Algo a medida', 'Precios', 'Sala de exhibición']); }
  };
  C.preparar = function (h) {
    function nota(t) { return [{ t: t }]; }
    function texto(m) { return m[1] + ' (ref. ' + m[0] + ')'; }
    C.temas = [
      { id: 'precio', p: 1, k: 'precios|precio|cuanto cuesta|cuanto vale|cuanto cuestan|cuanto sale|costo|presupuesto|mas barato|economico', r: nota('Los precios no están publicados: dependen del modelo, la medida y el acabado. Dígame qué mueble le interesa y le dejo listo el mensaje para que Bepra le dé el precio.'), chips: ['Ayúdeme a elegir', 'Algo a medida', 'Sala de exhibición'] },
      { id: 'sala', p: 1, k: 'sala de exhibicion|exhibicion|donde quedan|donde queda|donde estan|tienda|direccion|ubicacion|como llego|como llegar|verlos en persona|ver los muebles|showroom|horario|a que hora|abren|cierran|abiertos', r: [{ t: 'La sala de exhibición está en la avenida Libertador, cruce con avenida Demócrata, en San Cristóbal. Abre a las 9:00. La hora de cierre conviene preguntarla antes de ir.' }, { ir: 'Abrir en Google Maps', href: 'https://www.google.com/maps/search/?api=1&query=Muebleria+Bepra+San+Cristobal+Tachira' }] },
      { id: 'envio', p: 2, k: 'envio|envios|envian|entregan|entrega|delivery|flete|domicilio|a caracas|a merida|otra ciudad|cuanto tardan|cuanto se tardan|tiempo de entrega|cuanto demora|para cuando', r: nota('El tiempo de entrega y los envíos no están publicados. Ponga su ciudad en el mensaje y Bepra le responde con el tiempo y el costo.'), chips: ['Ayúdeme a elegir', 'Algo a medida'] },
      { id: 'pago', p: 2, k: 'forma de pago|formas de pago|como se paga|cuotas|cashea|credito|abono|inicial|zelle|pago movil|financiamiento', r: function (s) { return [{ t: 'Las formas de pago no están publicadas. Consúltelo directo con Bepra:' }, C.wa('Preguntarlo por WhatsApp', 'Hola, Bepra. Vengo de su página web y tengo una pregunta: ' + s)]; } },
      { id: 'garantia', p: 2, k: 'garantia|se dana|reparan|reparacion|tapizan|retapizar|restaurar', r: function (s) { return [{ t: 'Eso no está publicado y es importante que se lo respondan bien. Pregúntelo antes de pedir:' }, C.wa('Preguntarlo por WhatsApp', 'Hola, Bepra. Vengo de su página web y tengo una pregunta: ' + s)]; } },
      { id: 'material', p: 1, k: 'material|materiales|madera|mdf|tela|telas|colores|color|acabado|acabados|se mancha', r: nota('Depende del modelo. Hay piezas publicadas en cedro macizo y en madera con asientos tapizados. El material, la tela y el color de cada mueble se conversan con Bepra: puede pedirlo a su gusto en el mensaje.'), chips: ['Ayúdeme a elegir', 'Algo a medida'] },
      { id: 'proyecto', p: 2, manda: 1, k: 'hotel|hoteles|posada|local comercial|restaurante|comercio|oficina|proyecto|arquitecto|al mayor', r: [{ t: 'Sí, Bepra fabrica para hoteles y comercios. Se cotiza por proyecto: el plano o las medidas, la cantidad de piezas y la fecha de apertura.' }, { ir: 'Ver hoteles y comercios', href: 'a-medida.html#proyectos' }], chips: ['Algo a medida', 'Sala de exhibición'] },
      { id: 'quien', p: 1, k: 'quienes son|cuantos anos|experiencia|taller propio|fabricantes|fabrican ustedes|importado|importados|son de aqui', r: nota('Bepra es una mueblería de San Cristóbal con taller propio y más de 30 años de experiencia. Los muebles se hacen en el taller.') },
      { id: 'disponible', p: 1, k: 'disponible|disponibles|entrega inmediata|en existencia|stock|lo tienen', r: nota('La disponibilidad la confirma Bepra. Dígame qué modelo le interesa y le preparo la consulta.'), chips: ['Ayúdeme a elegir', 'Cotizar este mueble'].slice(0, actual ? 2 : 1) }
    ];
    var ciudad = { id: 'ciudad', etiqueta: 'Ciudad', texto: 1, q: '¿En qué ciudad lo necesita?', chips: ['San Cristóbal', 'Otra, la escribo por WhatsApp'], salta: 'Otra, la escribo por WhatsApp', lee: h.libre };
    var medida = { id: 'medida', etiqueta: 'Medidas', texto: 1, q: '¿Tiene las medidas del espacio? Pueden ser aproximadas.', chips: ['No las tengo todavía'], salta: 'No las tengo todavía', lee: h.libre };
    var nombre = { id: 'nombre', etiqueta: 'Nombre', texto: 1, q: '¿Su nombre?', chips: ['Prefiero no decirlo'], salta: 'Prefiero no decirlo', lee: h.nombre };
    function modelos(d) { return M.filter(function (m) { return m[2] === d.espacio; }); }
    var leeModelo = h.opcion(M.map(function (m) { return [m[1], m[4]]; }));
    function cierre(l, d) { if (d.medida) l.push('- Medidas del espacio: ' + d.medida); if (d.ciudad) l.push('- Ciudad de entrega: ' + d.ciudad); if (d.nombre) l.push('- Nombre: ' + d.nombre); l.push('¿Me pueden indicar precio, medidas y tiempo de entrega?'); return l.join('\n'); }
    function deNombre(n) { return M.filter(function (m) { return m[1] === n; })[0]; }
    C.flujos = {
      elegir: {
        k: 'ayudeme a elegir|elegir|busco|quiero un mueble|muebles|mueble|sofa|sofas|para la sala|juego de sala|juego de cuarto|cama|comedor|mesa|silla|sillas|closet|cocina|cuarto|dormitorio|catalogo|modelos|cotizar|me interesa|quiero comprar|curvo|modular',
        pasos: [
          { id: 'espacio', etiqueta: 'Espacio', limpia: ['modelo'], q: '¿Para qué espacio es?', chips: ['Sala', 'Dormitorio', 'Comedor', 'Cocina'],
            pre: function (s) { var r = leeModelo(s); if (r) return { v: deNombre(r.v)[2] }; return this.lee(s); }, lee: h.opcion([['Sala', 'sala|sofa|sofas|recibo|sillon'], ['Dormitorio', 'dormitorio|cuarto|habitacion|cama|closet'], ['Comedor', 'comedor|mesa|sillas'], ['Cocina', 'cocina|meson']]) },
          { id: 'modelo', etiqueta: 'Modelo', q: function (d) { return modelos(d).length > 1 ? 'Para ' + ({ Sala: 'la sala', Dormitorio: 'el dormitorio', Comedor: 'el comedor' })[d.espacio] + ' hay estos modelos en el catálogo. ¿Cuál le gusta?' : 'En el catálogo está este modelo, y se hace a medida. ¿Le interesa?'; }, chips: function (d) { return modelos(d).map(function (m) { return m[1]; }).concat(['Aún no me decido']); }, salta: 'Aún no me decido',
            pre: function (s) { return leeModelo(s); }, lee: function (s, d) { var r = leeModelo(s); return r || (/^(si|ese|claro)\b/.test(h.norm(s)) && d && modelos(d).length === 1 ? { v: modelos(d)[0][1] } : null); }, ver: function (v) { return texto(deNombre(v)); } },
          medida, ciudad, nombre
        ],
        mensaje: function (d) { return cierre(d.modelo ? ['Hola, Bepra. Vi su catálogo y me interesa este modelo:', '- ' + texto(deNombre(d.modelo))] : ['Hola, Bepra. Vi su catálogo y busco un mueble para: ' + d.espacio.toLowerCase() + '. Todavía no me decido por un modelo.'], d); }
      },
      este: { k: '', pasos: [medida, ciudad, nombre], mensaje: function (d) { return cierre(['Hola, Bepra. Vi su catálogo y me interesa este modelo:', '- ' + texto(actual)], d); } },
      lista: { k: '', pasos: [ciudad, nombre], mensaje: function (d) { return cierre(['Hola, Bepra. Vi su catálogo y me interesan estos modelos:'].concat(lista().map(function (x) { return '- ' + x.n + ' (ref. ' + x.r + ')'; })), d); } },
      medida: {
        k: 'algo a medida|a medida|a la medida|personalizado|hacen a medida|puerta oculta|puertas ocultas|revestimiento|revestimientos|panel|paneles|mandar a hacer|me hacen',
        pasos: [
          { id: 'mueble', etiqueta: 'Mueble', texto: 1, q: '¿Qué mueble necesita?', chips: ['Clóset', 'Cocina o mesón', 'Sofá o sala', 'Comedor', 'Juego de cuarto', 'Revestimiento de pared', 'Puerta oculta'], pre: h.opcion([['Clóset', 'closet|armario|vestier'], ['Cocina o mesón', 'cocina|meson'], ['Revestimiento de pared', 'revestimiento|panel|paneles'], ['Puerta oculta', 'puerta oculta|puertas ocultas'], ['Sofá o sala', 'sofa'], ['Comedor', 'comedor'], ['Juego de cuarto', 'cama|juego de cuarto']]), lee: h.libre },
          medida,
          { id: 'acabado', etiqueta: 'Material o acabado', texto: 1, q: '¿Algún material o color que le guste?', chips: ['Que me asesoren'], salta: 'Que me asesoren', lee: h.libre },
          ciudad, nombre
        ],
        nota: function () { return 'En el chat de WhatsApp puede adjuntar fotos del espacio o de una referencia.'; },
        mensaje: function (d) { var l = ['Hola, Bepra. Quiero cotizar un mueble a medida.', '- Mueble: ' + d.mueble]; if (d.medida) l.push('- Medidas aproximadas: ' + d.medida); if (d.acabado) l.push('- Material o acabado: ' + d.acabado); if (d.ciudad) l.push('- Ciudad de entrega: ' + d.ciudad); if (d.nombre) l.push('- Nombre: ' + d.nombre); l.push('Les envío fotos del espacio por aquí.'); return l.join('\n'); }
      }
    };
    C.acciones = {
      'Ayúdeme a elegir': function () { C.iniciar(C.flujos.elegir); },
      'Cotizar este mueble': function () { if (actual) C.iniciar(C.flujos.este, '', actual[1] + ', ref. ' + actual[0] + '.'); else C.iniciar(C.flujos.elegir); },
      'Cotizar mi lista': function () { C.iniciar(C.flujos.lista, '', 'En su lista: ' + lista().map(function (x) { return x.n; }).join(', ') + '.'); }
    };
  };
})();
