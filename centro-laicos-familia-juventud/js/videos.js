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
      f.src = ORIGEN + '/embed/' + caja.getAttribute('data-id') + '?autoplay=1&rel=0&playsinline=1&enablejsapi=1' + (/^https?:/.test(location.protocol) ? '&origin=' + encodeURIComponent(location.origin) : '');
      f.title = 'Video: ' + caja.getAttribute('data-titulo');
      f.allow = 'autoplay; encrypted-media; picture-in-picture';
      f.setAttribute('allowfullscreen', '');
      var reloj = setTimeout(function(){ if (!listo) fallo(); }, 8000);
      function fallo(){ clearTimeout(reloj); if (f.parentNode) f.parentNode.removeChild(f); caja.classList.remove('vid-activo'); caja.classList.add('vid-fallo'); }
      /* Si el reproductor no avisa que está reproduciendo en 4 s (por ejemplo, muro de YouTube), se ofrece verlo allí.
         El reproductor se queda: la persona puede seguir intentándolo. */
      var sonando = false, aviso = null, relojAviso = null;
      function quitaAviso(){ if (aviso) { aviso.parentNode.removeChild(aviso); aviso = null; } }
      window.addEventListener('message', function(e){
        if (e.origin !== ORIGEN || e.source !== f.contentWindow) return;
        var d; try { d = JSON.parse(e.data); } catch (x) { return; }
        var estado = d.event === 'onStateChange' ? d.info : (d.info && d.info.playerState);
        if (estado === 1) { sonando = true; clearTimeout(relojAviso); quitaAviso(); }
      });
      function saluda(){ if (f.contentWindow) f.contentWindow.postMessage(JSON.stringify({event: 'listening', id: 1, channel: 'widget'}), ORIGEN); }
      relojAviso = setTimeout(function(){
        if (sonando || !f.parentNode) return;
        aviso = document.createElement('p'); aviso.className = 'vid-lento'; aviso.setAttribute('role', 'status');
        var a = document.createElement('a'); a.href = 'https://www.youtube.com/watch?v=' + caja.getAttribute('data-id'); a.target = '_blank'; a.rel = 'noopener'; a.textContent = 'véalo en YouTube';
        aviso.appendChild(document.createTextNode('¿No empieza? ')); aviso.appendChild(a); aviso.appendChild(document.createTextNode(' (pestaña nueva).'));
        caja.parentNode.insertBefore(aviso, caja.nextSibling);
      }, 4000);
      f.addEventListener('load', function(){ listo = true; clearTimeout(reloj); saluda(); setTimeout(saluda, 1200); });
      f.addEventListener('error', fallo);
      caja.classList.add('vid-activo'); caja.appendChild(f); f.focus();
    });
  });
})();
