/* Ficha del Salón La Chinita: datos publicados y forma de hablar. */
(function () {
  'use strict';
  var C = window.ASISTENTE = {
    nombre: 'La Chinita', del: 'del Salón La Chinita', equipo: 'el salón', trato: 'tu', boton: 'Asistente',
    saludo: [{ t: '¡Hola! La agenda de 2027 está abierta. Cuéntame qué vas a celebrar y te dejo la cotización lista para enviar.' }],
    saludo2: '¡Hola! ¿Qué vas a celebrar?',
    menu: ['Cotizar mi fiesta', 'Paquetes', '¿Cuántos invitados caben?', 'Visitar el salón']
  };
  C.preparar = function (h) {
    function nota(t) { return [{ t: t }]; }
    function duda(t) { return function (s) { return [{ t: t }, C.wa('Preguntarlo por WhatsApp', 'Hola, vengo de la página web del salón y tengo una pregunta: ' + s)]; }; }
    var tipos = [['Boda', 'boda|matrimonio|casamiento|me caso|nos casamos'], ['15 años', '15 anos|quince anos|quinceanera|quinceanero|quinceaneros|los 15|mis 15|sus 15|los quince'], ['Revelación de sexo', 'revelacion|revelacion de sexo|gender'], ['Baby shower', 'baby shower|babyshower'], ['Graduación', 'graduacion|grado|promocion de bachilleres'], ['Cumpleaños', 'cumpleanos|cumple|fiesta infantil'], ['Reencuentro', 'reencuentro|reunion familiar'], ['Conferencia', 'conferencia|taller|evento de empresa|corporativo'], ['Otra celebración', 'otra|bautizo|aniversario|comunion|despedida']];
    C.temas = [
      { id: 'precio', p: 1, k: 'precio|precios|cuanto cuesta|cuanto vale|cuanto cobran|cuanto sale|cuanto es|costo|tarifa|presupuesto|alquiler', r: nota('Los precios no están publicados: el salón los da según la fecha, los invitados y el paquete. Te preparo la cotización en un minuto.'), chips: ['Cotizar mi fiesta', 'Paquetes'] },
      { id: 'paquetes', p: 1, k: 'paquetes|paquete|plan 15 anos|planes|plan|full party|que incluye|incluye|incluyen|todo incluido', r: nota('El salón destaca dos: el Plan 15 años y el Full party. Qué trae cada uno y su precio te lo confirman al cotizar. También puedes pedir algo a la medida.'), chips: ['Cotizar mi fiesta', '¿Qué puedo sumar?'] },
      { id: 'cupo', p: 2, k: 'cuantos invitados caben|cuantas personas caben|cuantos caben|capacidad|aforo|caben', r: nota('La capacidad no está publicada. Pon cuántos invitados esperas y el salón te dice si caben sentados y de pie.'), chips: ['Cotizar mi fiesta', 'Visitar el salón'] },
      { id: 'extras', p: 1, k: 'que puedo sumar|sumar|360|plataforma|cabina|cabina espejada|robots|robot led|megatorre|fotografo|fotografia|fotos|animacion|animador|dj|musica|luces|hora loca', r: nota('Con los proveedores del salón puedes sumar plataforma 360 o cabina espejada, robots y megatorre LED, fotografía y animación. Se cotizan junto con la fiesta.'), chips: ['Cotizar mi fiesta', 'Paquetes'] },
      { id: 'visita', p: 1, k: 'visitar el salon|visitar|visita|conocer el salon|ir a ver|verlo|donde queda|donde estan|donde es|direccion|ubicacion|como llegar|como llego|mapa', r: [{ t: 'El salón está en la Av. 28 La Limpia, Maracaibo. Atienden de lunes a viernes de 9:00 a. m. a 5:00 p. m. y el domingo está cerrado. Avisa antes de ir:' }, { wa: 'Preguntar por una visita', href: 'https://wa.me/?text=' + encodeURIComponent('Hola, quiero visitar el Salón La Chinita antes de reservar. ¿Qué día puedo ir?') }] },
      { id: 'horario', p: 1, k: 'horario|a que hora|atienden|abren|abierto|abiertos|sabado|sabados|domingos', r: nota('Atienden de lunes a viernes de 9:00 a. m. a 5:00 p. m. El domingo está cerrado y el horario del sábado lo confirma el salón. Es el horario de atención, no el de las fiestas.') },
      { id: 'libre', p: 1, k: 'esta libre|estan libres|disponible|disponibilidad|disponibles|fecha libre|fechas|hay fecha|agenda|ocupado', r: nota('La agenda de 2027 está abierta, pero no puedo ver qué días quedan. Dime la fecha que quieres y el salón te confirma si está libre.'), chips: ['Cotizar mi fiesta', 'Visitar el salón'] },
      { id: 'servicio', p: 2, k: 'estacionamiento|estacionar|planta electrica|se va la luz|banos|bano|aire acondicionado|cocina|comida|catering|torta|bebidas|licor|mesas|sillas|decoracion|hasta que hora|llevar mi', r: duda('Ese detalle no está publicado. Es buena pregunta para hacer antes de reservar:') },
      { id: 'pago', p: 2, k: 'como se paga|forma de pago|formas de pago|cuotas|abono|inicial|apartar|deposito|zelle|pago movil|cashea|cancelacion', r: duda('Las formas de pago y cómo apartar la fecha no están publicadas. Pregúntaselo al salón:') },
      { id: 'opinion', p: 1, k: 'opiniones|resenas|recomiendan|es bueno|calificacion', r: nota('El salón tiene 4,5 en Google Maps, con 58 reseñas. Quienes han celebrado allí destacan el buen servicio.') },
      { id: 'eventos', p: 1, k: 'que eventos|tipos de evento|hacen bodas|hacen fiestas|que fiestas', r: nota('Se celebran bodas, 15 años, revelaciones de sexo, baby showers, graduaciones, cumpleaños, reencuentros y conferencias.'), chips: ['Cotizar mi fiesta', 'Paquetes'] }
    ];
    C.flujos = {
      fiesta: {
        k: 'cotizar mi fiesta|los 15|mis 15|sus 15|los quince|cotizar|cotizacion|reservar|fiesta|evento|celebrar|boda|matrimonio|15 anos|quince anos|quinceanera|quinceanero|baby shower|revelacion|graduacion|cumpleanos|cumple|reencuentro|conferencia|bautizo|aniversario|alquilar el salon|alquilar',
        pasos: [
          { id: 'tipo', etiqueta: 'Evento', limpia: ['plan'], q: '¿Qué vas a celebrar?', chips: tipos.map(function (t) { return t[0]; }), pre: h.opcion(tipos), lee: h.opcion(tipos) },
          { id: 'fecha', etiqueta: 'Fecha', q: '¿Qué fecha de 2027 te gustaría?', salta: 'Aún no sé la fecha', chips: ['Aún no sé la fecha'], ver: h.largo, ayuda: 'Escríbela como «20 de marzo» o «20/3/2027».',
            pre: function (s) { var r = h.fecha(s); return r && r.v && r.v.getFullYear() === 2027 ? r : null; },
            lee: function (s) { var r = h.fecha(s); if (r && r.v && r.v.getFullYear() !== 2027) return { e: 'La agenda que está abierta es la de 2027. Dime una fecha de ese año.' }; return r && r.v ? { v: r.v, nota: 'Anotado: ' + h.largo(r.v) + '. Si está libre te lo confirma el salón.' } : r; } },
          { id: 'invitados', etiqueta: 'Invitados', q: '¿Cuántos invitados, más o menos?', chips: ['50', '100', '150', '200'], salta: 'Aún no sé', pre: h.personas, lee: function (s) { var r = h.personas(s, true); return r && r.n > 2000 ? { e: 'Revisa el número de invitados, por favor.' } : r; }, ayuda: 'Escríbelo con un número.' },
          { id: 'plan', etiqueta: 'Paquete', q: '¿Tienes algún paquete en mente?', chips: function (d) { return (d.tipo === '15 años' ? ['Plan 15 años'] : []).concat(['Full party', 'A la medida', 'Aún no sé']); }, salta: 'Aún no sé', pre: h.opcion([['Full party', 'full party'], ['Plan 15 años', 'plan 15 anos|plan quince']]), lee: h.opcion([['Plan 15 años', 'plan 15 anos|15|quince'], ['Full party', 'full|full party|party'], ['A la medida', 'a la medida|medida|personalizado']]) },
          { id: 'extra', etiqueta: 'Quiero sumar', texto: 1, q: '¿Quieres sumar algo? Puedes escribir varias cosas.', chips: ['Nada por ahora', 'Plataforma 360 o cabina espejada', 'Robots y megatorre LED', 'Fotografía', 'Animación'], salta: 'Nada por ahora', lee: function (s) { return /^(no|nada)\b/.test(h.norm(s)) ? { v: null } : h.libre(s); } },
          { id: 'nombre', etiqueta: 'Nombre', texto: 1, q: '¿Cómo te llamas?', salta: 'Prefiero no decirlo', chips: ['Prefiero no decirlo'], lee: h.nombre }
        ],
        nota: function () { return 'El salón te confirma la fecha, el precio y qué incluye.'; },
        mensaje: function (d) { var l = ['Hola, quiero cotizar un evento en el Salón La Chinita.', 'Tipo de evento: ' + d.tipo, 'Fecha: ' + (d.fecha ? h.largo(d.fecha) : 'por definir'), 'Invitados: ' + (d.invitados || 'por definir'), 'Paquete: ' + (d.plan || 'aún no sé')]; if (d.extra) l.push('Quiero sumar: ' + d.extra); if (d.nombre) l.push('Mi nombre: ' + d.nombre); l.push('¿Está libre esa fecha y qué incluye?'); return l.join('\n'); }
      }
    };
  };
})();
