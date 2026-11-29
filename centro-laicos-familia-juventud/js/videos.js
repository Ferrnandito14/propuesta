(function(){
  /* Videos de YouTube: la persona decide. Antes de pulsar no se contacta a YouTube ni a Google.
     Sin JavaScript, la portada abre el video en YouTube. */
  var cajas = [].slice.call(document.querySelectorAll('.vid'));
  var ORIGEN = 'https://www.youtube-nocookie.com';
  cajas.forEach(function(caja){
    var boton = caja.querySelector('.vid-play');
    if (!boton) return;
    caja.classList.add('vid-js');
    boton.addEventListener('click', function(){
      var f = document.createElement('iframe'), listo = false;
      f.src = ORIGEN + '/embed/' + caja.getAttribute('data-id') + '?autoplay=1&rel=0&playsinline=1';
      f.title = 'Video: ' + caja.getAttribute('data-titulo');
      f.allow = 'autoplay; encrypted-media; picture-in-picture';
      f.setAttribute('allowfullscreen', '');
      var reloj = setTimeout(function(){ if (!listo) fallo(); }, 8000);
      function fallo(){ clearTimeout(reloj); if (f.parentNode) f.parentNode.removeChild(f); caja.classList.remove('vid-activo'); caja.classList.add('vid-fallo'); }
      f.addEventListener('load', function(){ listo = true; clearTimeout(reloj); });
      f.addEventListener('error', fallo);
      caja.classList.add('vid-activo'); caja.appendChild(f); f.focus();
    });
  });
})();
