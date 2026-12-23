/* Ficha del Teatro Profesional de Lara: datos publicados y forma de hablar. */
(function () {
  'use strict';
  var raiz = document.currentScript.src.replace(/js\/[^\/]*$/, '');
  var C = window.ASISTENTE = {
    nombre: 'Teatro Profesional de Lara', del: 'del teatro', equipo: 'el equipo del teatro', trato: 'tu',
    boton: 'Asistente',
    saludo: [{ t: 'Hola. Te cuento sobre las funciones y la escuela, o preparo tu mensaje para el teatro. ¿Qué te trae por aquí?' }],
    saludo2: 'Hola. ¿Te ayudo con las funciones o con la escuela?',
    menu: ['Próxima función', 'Avísenme de la próxima', 'Estudiar teatro', 'Cómo llegar']
  };
  C.preparar = function (h) {
    var wa = function (a, b) { return C.wa(a, b); };
    C.temas = [
      { id: 'funcion', p: 1, k: 'proxima funcion|proxima obra|cartelera|que hay|que obra|obras|funcion|funciones|que presentan|que dan|programacion|fecha|cuando es|sin paz|toc toc|estreno|este fin de semana',
        r: [{ t: 'Ahora no hay una función nueva con fecha publicada. Las últimas anunciadas fueron TOC TOC (4 de diciembre, Teatro Juares) y Sin Paz (19 de diciembre, en la sede).\nPuedo preparar tu mensaje para que te avisen de la próxima.' }, { ir: 'Ver la cartelera', href: raiz + 'cartelera/' }],
        chips: ['Avísenme de la próxima', 'Estudiar teatro', 'Cómo llegar'] },
      { id: 'entradas', p: 1, k: 'entrada|entradas|boleto|boletos|ticket|precio de la entrada|cuanto cuesta la entrada|comprar entrada|reservar entrada|taquilla|reservar puesto|cuanto cuesta ir',
        r: [{ t: 'Las entradas se reservan por WhatsApp y el teatro responde con el precio y la forma de pago. No hay precios publicados, y ahora mismo tampoco una función a la venta.' }], chips: ['Avísenme de la próxima', 'Próxima función'] },
      { id: 'precio', k: 'precio|precios|cuanto cuesta|cuanto vale|costo|cuanto sale|mensualidad|cuanto es|tarifa|como se paga|forma de pago|pago movil|zelle',
        r: [{ t: 'El teatro no tiene precios publicados, ni de entradas ni de la escuela. Los da el equipo por WhatsApp.' }], chips: ['Estudiar teatro', 'Avísenme de la próxima'] },
      { id: 'escuelainfo', p: 1, k: 'escuela|clases|clase|curso|cursos|taller|talleres|niveles|nivel|requisitos|experiencia previa|horario de clases|cuando empiezan|profesor|formacion',
        r: [{ t: 'El teatro forma actores desde 1993, por niveles. Las inscripciones abrieron en febrero en 2024 y en 2025. La fecha de 2027, los grupos por edad, los horarios y el costo los confirma el teatro.' }, { ir: 'Ver la escuela', href: raiz + 'escuela/' }], chips: ['Pedir información de la escuela', 'Cómo llegar'] },
      { id: 'edad', p: 2, k: 'edad|edades|ninos|nino|nina|mi hijo|mi hija|adolescente|adolescentes|anos puede|adultos mayores',
        r: [{ t: 'No hay edades publicadas, ni para la escuela ni para las obras. Dime la edad en el mensaje y el teatro te dice qué grupo hay.' }], chips: ['Pedir información de la escuela', 'Avísenme de la próxima'] },
      { id: 'llegar', p: 1, k: 'donde queda|donde quedan|donde es|donde estan|como llegar|como llego|direccion|ubicacion|sede|mapa|calle',
        r: [{ t: 'La sede está en la esquina de la carrera 16 con calle 24, en el centro de Barquisimeto. Algunas funciones han sido en otras salas, como el Teatro Juares, así que revisa el lugar de cada una.' }, { ir: 'Abrir en Google Maps', href: 'https://www.google.com/maps/search/?api=1&query=Teatro+Profesional+de+Lara+Barquisimeto' }] },
      { id: 'estaciona', p: 1, k: 'estacionamiento|estacionar|silla de ruedas|accesible|bano|banos|aire acondicionado|comida', r: function (s) { return [{ t: 'Ese detalle de la sede no está publicado. Pregúntaselo al teatro:' }, wa('Preguntarlo por WhatsApp', 'Hola, vengo de la página web y tengo una pregunta: ' + s)]; } },
      { id: 'historia', p: 1, k: 'historia|desde cuando|quienes son|cuantos anos tienen|fundacion|trayectoria|archivo|obras anteriores|bodas de sangre',
        r: [{ t: 'El teatro forma actores desde 1993. Además de su sede, ha presentado su trabajo en Caracas y en Maracaibo, y en septiembre de 2026 llevó Bodas de sangre al Festival Cervantes.' }, { ir: 'Ver el archivo de obras', href: raiz + 'archivo/' }] },
      { id: 'grupo', p: 2, k: 'colegio|grupo grande|institucion|empresa|contratar|alquilar|alquiler|llevar la obra|funcion privada', r: function (s) { return [{ t: 'Eso se conversa directo con el teatro. No hay condiciones publicadas para grupos ni para contratar una función.' }, wa('Escribir al teatro', 'Hola, vengo de la página web. ' + s)]; } },
      { id: 'casting', p: 1, k: 'casting|audicion|audiciones|actuar con ustedes|quiero ser actor|quiero ser actriz|quiero actuar', r: [{ t: 'No hay audiciones publicadas. La puerta de entrada que el teatro anuncia es su escuela, por niveles.' }], chips: ['Pedir información de la escuela', 'Próxima función'] }
    ];
    C.flujos = {
      aviso: {
        k: 'avisenme de la proxima|avisenme|avisame|aviso|que me avisen|me avisan|enterarme|notificarme|quiero ir|reservar entradas',
        pasos: [
          { id: 'gusto', etiqueta: 'Me gusta', q: '¿Qué te gustaría ver?', chips: ['Comedia', 'Drama', 'Clásicos', 'Para ir en familia', 'Cualquiera'], lee: h.opcion([['Comedia', 'comedia|reir|risa|gracioso'], ['Drama', 'drama|dramatica|serio'], ['Clásicos', 'clasico|lorca|shakespeare'], ['Para ir en familia', 'familia|ninos|hijos'], ['Cualquiera', 'cualquiera|todo|lo que sea|me da igual']]) },
          { id: 'personas', etiqueta: 'Personas', q: '¿Con cuántas personas irías, contándote a ti?', chips: ['1', '2', '4', '6'], pre: h.personas, lee: function (s) { var r = h.personas(s, true); return r && r.n > 60 ? { e: 'Para un grupo de más de 60, mejor cuéntaselo directo al teatro. Pon aquí hasta 60.' } : r; }, ayuda: 'Escríbelo con un número.' },
          { id: 'nombre', etiqueta: 'Nombre', texto: 1, q: '¿A nombre de quién va el aviso?', salta: 'Prefiero no decirlo', chips: ['Prefiero no decirlo'], lee: h.nombre }
        ],
        mensaje: function (d) { return 'Hola' + (d.nombre ? ', soy ' + d.nombre : '') + '. Quiero que me avisen de la próxima función.' + (d.gusto !== 'Cualquiera' ? '\nMe gusta: ' + d.gusto.toLowerCase() + '.' : '') + '\nIríamos ' + d.personas + (d.personas === '1' ? ' persona.' : ' personas.'); }
      },
      escuela: {
        k: 'pedir informacion de la escuela|estudiar teatro|estudiar|inscribirme|inscribir|inscripcion|inscripciones|aprender a actuar|aprender teatro|quiero clases',
        pasos: [
          { id: 'edad', etiqueta: 'Edad', q: 'La escuela trabaja por niveles, desde 1993. ¿Qué edad tiene quien estudiaría?', ayuda: 'Escríbela con un número.', pre: function (s) { var m = /\b(\d{1,2}) anos\b/.exec(h.norm(s)); return m ? { v: m[1] } : null; },
            ver: function (v) { return v + ' años'; }, lee: function (s) { var m = /\b(\d{1,3})\b/.exec(h.norm(s)); return m ? (+m[1] >= 3 && +m[1] <= 99 ? { v: String(+m[1]) } : { e: 'Revisa la edad, por favor.' }) : null; } },
          { id: 'exp', etiqueta: 'Experiencia', q: '¿Tiene experiencia en teatro?', chips: ['Ninguna, empieza de cero', 'Algo de experiencia', 'Ya actuó en obras'], lee: h.opcion([['Ninguna, empieza de cero', 'ninguna|cero|nada|no|nunca'], ['Algo de experiencia', 'algo|poco|poca|si|un taller'], ['Ya actuó en obras', 'actuo|actuado|obras|varias']]) },
          { id: 'horario', etiqueta: 'Horario', q: '¿Qué horario le conviene?', chips: ['Mañana', 'Tarde', 'Noche', 'Fin de semana'], lee: h.opcion([['Mañana', 'manana|mananas|temprano'], ['Tarde', 'tarde|tardes'], ['Noche', 'noche|noches'], ['Fin de semana', 'fin de semana|sabado|domingo']]) },
          { id: 'nombre', etiqueta: 'Nombre', texto: 1, q: '¿Cómo te llamas?', lee: h.nombre }
        ],
        mensaje: function (d) { return 'Hola, quiero información para inscribirme en la escuela de teatro.\nNombre: ' + d.nombre + '\nEdad de quien estudiaría: ' + d.edad + '\nExperiencia: ' + d.exp + '\nHorario que me conviene: ' + d.horario + '\n¿Cuándo empieza el próximo grupo y cuánto cuesta?'; }
      }
    };
  };
})();
