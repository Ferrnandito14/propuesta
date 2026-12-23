# Digitaxis: propuesta de página de reservas

Propuesta de diseño de Fernando Romero. No es el sitio oficial de Digitaxis.

## Archivos

- `index.html`: la página.
- `reserva.js` y `reserva.css`: el formulario que arma el mensaje de WhatsApp. Es un módulo que otras propuestas pueden reutilizar.
- `f/`: logo y fotos de Digitaxis (perfil y publicaciones públicas de Instagram, recortadas y sin datos de cámara), y `og.jpg` para la vista previa en WhatsApp. Crédito en la página: «Foto: Digitaxis».
- `fuentes/`: Montserrat (titulares y precios, la más parecida a la rotulación de sus piezas) y Barlow (texto corrido), licencia SIL Open Font License 1.1 con su texto en `OFL-*.txt`, subconjunto latino, alojadas aquí para no depender de Google Fonts.

## Promoción con fecha de vencimiento

La promoción vale del 10/12/2026 al 10/01/2027. La página cambia sola según la fecha: antes dice «Próximamente», el 10/01 «vence hoy» y desde el 11/01 oculta los precios y muestra «a cotizar». Para ver otra fecha: `index.html?hoy=2027-01-11`.

## Reutilizar el formulario en otra propuesta

1. Copia `reserva.js` y `reserva.css` a la carpeta del negocio y enlázalos:
   ```html
   <link rel="stylesheet" href="reserva.css">
   <script src="reserva.js"></script>
   ```
2. Pon la clase `rwa` en el `<form>` y envuelve cada pregunta en un contenedor con `data-campo` y `data-etiqueta`:
   ```html
   <form id="mi-form" class="rwa">
     <div data-campo data-etiqueta="Fecha" data-requerido data-error="Elige la fecha.">
       <label for="f-fecha">Fecha</label>
       <input id="f-fecha" name="fecha" type="date">
     </div>
     <fieldset data-campo data-etiqueta="Servicio" data-requerido>
       <legend>Servicio</legend>
       <div class="rwa-opciones">
         <label><input type="radio" name="servicio" value="Corte"><span>Corte</span></label>
         <label><input type="radio" name="servicio" value="Barba"><span>Barba</span></label>
       </div>
     </fieldset>
     <button type="submit">Enviar por WhatsApp</button>
   </form>
   <pre class="rwa-mensaje" id="mi-vista"></pre>
   <p class="rwa-estado" id="mi-aviso" role="status"></p>
   ```
3. Inícialo al final de la página:
   ```js
   ReservaWA.iniciar({
     formulario: '#mi-form',
     vista: '#mi-vista',      // opcional: el mensaje en vivo
     aviso: '#mi-aviso',      // opcional: estado tras enviar
     numero: '',              // vacío en la propuesta; el negocio pone el suyo
     saludo: 'Hola. Quiero reservar:',
     cierre: 'Enviado desde la web.'
   });
   ```

## Atributos

| Atributo | Para qué |
|---|---|
| `data-campo` | Marca el contenedor de una pregunta. |
| `data-etiqueta` | Nombre que sale en el mensaje. |
| `data-requerido` | No deja enviar sin respuesta. |
| `data-error` | Texto propio cuando falta el dato. |
| `data-mostrar-si="name=valor"` | Muestra la pregunta solo con ese valor (admite `A\|B`). Oculta, no sale en el mensaje. |
| `data-unidad="maleta\|maletas"` | Singular y plural para números. |
| `data-fecha="name"` | En un campo de hora: con qué fecha se compara para avisar si ya pasó. |
| `data-reserva="name=valor"` | En un botón fuera del formulario: marca ese valor al pulsarlo. |
| `data-reserva-form="#id"` | Con dos formularios en la página: a cuál afecta el botón. |

Los colores se cambian con las variables `--rwa-acento`, `--rwa-texto`, `--rwa-borde` y las demás que lista la cabecera de `reserva.css`.

## Qué hace al enviar

- Revisa los campos y lleva al primero que falta.
- Rechaza fechas pasadas, horas de hoy que ya pasaron y números con decimales.
- Escribe la fecha y la hora en palabras: «viernes 18 de diciembre de 2026», «3:30 p. m.».
- Abre `https://wa.me/<número>?text=...`. Sin número, WhatsApp pregunta a quién enviarlo.

No usa servidor ni guarda datos.

## Asistente de ejemplo

Botón «Asistente»: responde con la información publicada y arma el mensaje de WhatsApp. No usa inteligencia artificial, no guarda datos y no confirma citas, fechas ni precios.

- `asistente-datos.js`: lo que sabe y cómo habla. Si cambia un dato de la página, cámbialo también aquí.
- `asistente.js`: el motor, igual en todas las propuestas.
- `asistente.css`: colores y letras de la marca.
