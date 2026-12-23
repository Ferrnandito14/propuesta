/* Ficha de Odonto Smile: datos publicados y forma de hablar. No da consejos médicos. */
(function () {
  'use strict';
  var C = window.ASISTENTE = {
    nombre: 'Odonto Smile', del: 'de Odonto Smile', equipo: 'el consultorio', trato: 'tu', boton: 'Asistente',
    saludo: [{ t: 'Hola. Puedo preparar tu cita o responder sobre tratamientos, Cashea y cómo llegar. ¿Qué necesitas?' }],
    saludo2: 'Hola. ¿Quieres pedir una cita o tienes una pregunta?',
    menu: ['Pedir una cita', 'Pagar con Cashea', 'Tratamientos', 'Cómo llegar']
  };
  C.preparar = function (h) {
    var EV = 'Una evaluación';
    function nota(t) { return [{ t: t }]; }
    C.temas = [
      { id: 'dolor', p: 6, solo: 1, k: 'dolor|me duele|duele|sangra|sangrando|sangrado|hinchado|hinchada|hinchazon|inflamado|inflamada|absceso|pus|fiebre|infeccion|se me partio|se me cayo|se me rompio|emergencia|urgencia|me golpee|que me tomo|antibiotico|ibuprofeno|amoxicilina|pastilla|medicamento',
        r: function (s) { return [{ t: 'No puedo darte indicaciones médicas por aquí: eso lo ve un especialista. Escríbele ya al consultorio para que te digan cuándo pueden atenderte. Si es una emergencia, ve a un centro de salud.' }, C.wa('Escribir al consultorio', 'Hola, necesito que me atiendan lo antes posible: ' + s)]; } },
      { id: 'medico', p: 4, manda: 1, solo: 1, k: 'embarazada|embarazo|diabetes|diabetico|hipertenso|hipertension|alergica|alergico|alergia|anestesia|me va a doler|es peligroso|contraindicaciones|cuanto dura el tratamiento|cuanto tarda|necesito brackets|necesito implante|que me recomiendan|recuperacion',
        r: function (s) { return [{ t: 'Eso depende de cada persona y lo responde el especialista en consulta. Puedes adelantárselo al consultorio:' }, C.wa('Contárselo al consultorio', 'Hola, antes de pedir una cita quiero consultar: ' + s)]; }, chips: ['Pedir una cita', 'Cómo llegar'] },
      { id: 'precio', p: 1, k: 'precio|precios|cuanto cuesta|cuanto vale|cuanto cobran|cuanto sale|cuanto es|costo|presupuesto|consulta gratis',
        r: nota('No hay precios regulares publicados. El consultorio te da el costo según el tratamiento. Puedes pagar en cuotas con Cashea.'), chips: ['Pedir una cita', 'Pagar con Cashea'] },
      { id: 'cashea', p: 2, k: 'pagar con cashea|cashea|cuanto es la inicial|de cuanto es la inicial|cuanto de inicial|cuotas|inicial|financiamiento|credito|a credito|pagar por partes|nivel',
        r: nota('Sí, puedes pagar en cuotas con Cashea. La inicial depende de tu nivel en la app, y el consultorio te confirma la que esté vigente. Dile tu nivel al pedir la cita.'), chips: ['Pedir una cita', 'Promociones'] },
      { id: 'promo', p: 1, k: 'promocion|promociones|oferta|descuento|promo|70', r: [{ t: 'Ahora no hay una promoción vigente publicada. Las de julio y octubre ya vencieron. Las nuevas salen primero en su Instagram.' }, { ir: 'Ver @odontosmilebqto', href: 'https://www.instagram.com/odontosmilebqto/' }] },
      { id: 'trat', p: 1, k: 'tratamientos|tratamiento|que hacen|servicios|especialidades|que ofrecen', r: nota('El consultorio anuncia ortodoncia, implantes, limpieza, resinas, extracciones (también de cordales), tratamiento de conducto y prótesis.'), chips: ['Pedir una cita', 'Pagar con Cashea'] },
      { id: 'hacen', k: 'ortodoncia|brackets|implantes|implante|limpieza|resina|resinas|caries|extraccion|cordales|cordal|conducto|protesis|endodoncia', r: nota('Sí, ese tratamiento está entre los que anuncia el consultorio. El detalle y el costo te los dan en la evaluación.'), chips: ['Pedir una cita', 'Pagar con Cashea'] },
      { id: 'blanq', p: 2, manda: 1, k: 'blanqueamiento|carillas|diseno de sonrisa|invisalign|alineadores|odontopediatria|botox|ninos|mi hijo|mi hija|seguro|seguros|poliza', r: function (s) { return [{ t: 'Eso no aparece en lo que el consultorio publica. Pregúntaselo antes de ir:' }, C.wa('Preguntarlo por WhatsApp', 'Hola, vengo de la página web y tengo una pregunta: ' + s)]; } },
      { id: 'llegar', p: 1, k: 'donde queda|donde quedan|donde estan|como llegar|como llego|direccion|ubicacion|santiago plaza|mapa|local', r: [{ t: 'En el C.C. Santiago Plaza, local 1-11, carrera 19 esquina calle 14, Barquisimeto.' }, { ir: 'Abrir en Google Maps', href: 'https://www.google.com/maps/search/?api=1&query=Odonto+Smile+C.C.+Santiago+Plaza+Barquisimeto' }] },
      { id: 'horario', p: 1, k: 'horario|a que hora abren|a que hora|hasta que hora|abren los sabados|trabajan los sabados|sabados|domingos|atienden hoy|estan abiertos', r: nota('El horario no está publicado. Dime qué día y turno prefieres y el consultorio te responde con lo que tenga disponible.'), chips: ['Pedir una cita', 'Cómo llegar'] },
      { id: 'esteril', p: 1, k: 'esterilizan|esterilizado|higiene|instrumental|autoclave|bioseguridad', r: nota('El instrumental se esteriliza en autoclave, según muestra el consultorio en su Instagram.') },
      { id: 'cambiarcita', p: 6, k: 'cambiar mi cita|cancelar mi cita|mover mi cita|reprogramar|ya tengo cita|llegue tarde|no puedo ir', r: function (s) { return [{ t: 'No puedo ver la agenda desde aquí. Avísale al consultorio:' }, C.wa('Avisar al consultorio', 'Hola, es sobre mi cita: ' + s)]; } }
    ];
    var trat = [['Ortodoncia', 'ortodoncia|brackets|frenillos'], ['Implantes', 'implante|implantes'], ['Limpieza', 'limpieza'], ['Resina', 'resina|caries|calza'], ['Extracción', 'extraccion|cordal|cordales|sacar una muela|muela'], ['Conducto o prótesis', 'conducto|endodoncia|protesis'], [EV, 'evaluacion|no se|revision|chequeo|consulta']];
    C.flujos = {
      cita: {
        k: 'pedir una cita|cita|citas|agendar|turno|reservar|consulta|evaluacion|quiero ponerme|quiero hacerme|necesito una limpieza|quiero una limpieza',
        pasos: [
          { id: 'trat', etiqueta: 'Tratamiento', q: '¿Para qué tratamiento? Si tienes dudas, pide una evaluación.', chips: ['Ortodoncia', 'Implantes', 'Limpieza', 'Resina', 'Extracción', 'Conducto o prótesis', EV], pre: h.opcion(trat.slice(0, 6).concat([[EV, 'evaluacion|revision|chequeo']])), lee: h.opcion(trat) },
          { id: 'dia', etiqueta: 'Día', q: '¿Qué día prefieres?', chips: ['Mañana', 'El lunes', 'El miércoles', 'El viernes', 'Cualquier día'], salta: 'Cualquier día', pre: h.fecha, ver: h.largo, ayuda: 'Escríbelo como «8 de enero» o «el jueves».', lee: function (s) { return h.fecha(s); } },
          { id: 'turno', etiqueta: 'Turno', q: '¿En la mañana o en la tarde?', chips: ['En la mañana', 'En la tarde', 'Me da igual'], pre: function (s) { var m = /(en|por|de) la (manana|tarde)/.exec(h.norm(s)); return m ? { v: m[2] === 'tarde' ? 'En la tarde' : 'En la mañana' } : null; }, lee: h.opcion([['En la mañana', 'manana|temprano|am'], ['En la tarde', 'tarde|pm|mediodia'], ['Me da igual', 'igual|cualquiera|no importa']]) },
          { id: 'pago', etiqueta: 'Pago', q: '¿Piensas pagar en cuotas con Cashea?', chips: ['Sí, con Cashea', 'No', 'Todavía no sé'], pre: function (s) { return /cashea|cuotas/.test(h.norm(s)) ? { v: 'Sí, con Cashea' } : null; }, lee: h.opcion([['Sí, con Cashea', 'si|cashea|cuotas'], ['No', 'no|efectivo|contado'], ['Todavía no sé', 'todavia no se|no se|quizas']]) },
          { id: 'nivel', etiqueta: 'Nivel en Cashea', si: function (d) { return d.pago === 'Sí, con Cashea'; }, q: '¿Qué nivel tienes en Cashea?', chips: ['1', '2', '3', '4', '5', '6', 'No lo sé'], salta: 'No lo sé', lee: function (s) { var m = /\b([1-6])\b/.exec(h.norm(s)); return m ? { v: m[1] } : { e: 'El nivel va del 1 al 6. Lo ves en la app de Cashea.' }; } },
          { id: 'nombre', etiqueta: 'Nombre', texto: 1, q: '¿A nombre de quién va la cita?', salta: 'Prefiero no decirlo', chips: ['Prefiero no decirlo'], lee: h.nombre }
        ],
        mensaje: function (d) {
          var m = 'Hola' + (d.nombre ? ', soy ' + d.nombre : '') + '. Quiero pedir una cita para ' + (d.trat === EV ? 'una evaluación' : d.trat.toLowerCase()) + '.', tu = d.turno === 'Me da igual' ? '' : d.turno.toLowerCase();
          if (d.dia) m += '\nPrefiero el ' + h.largo(d.dia) + (tu ? ', ' + tu : '') + '.'; else m += '\nPuedo cualquier día' + (tu ? ', ' + tu : '') + '.';
          if (d.nivel) m += '\nPensaba pagar en cuotas con Cashea, soy nivel ' + d.nivel + '. ¿De cuánto sería la inicial?'; else if (d.pago === 'Sí, con Cashea') m += '\nPensaba pagar en cuotas con Cashea.';
          return m + '\n¿Qué disponibilidad tienen?';
        }
      }
    };
  };
})();
