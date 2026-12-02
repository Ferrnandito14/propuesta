(function(){
  /* Galería de fotos con visor propio: la foto se ve completa (sin recortar), con flechas, puntos, teclado y deslizar.
     Sin JavaScript, cada miniatura abre la foto en grande. */
  var gal = document.querySelector('.gal-datos');
  var enlaces = [].slice.call(document.querySelectorAll('.gal-it'));
  if (!gal || !enlaces.length || typeof HTMLDialogElement === 'undefined') return;
  var datos = JSON.parse(gal.textContent), d = null, p = 0, origen = null;

  function crea(){
    d = document.createElement('dialog'); d.className = 'ig-visor'; d.setAttribute('aria-label', 'Galería de fotos');
    d.innerHTML = '<button type="button" class="ig-cerrar" aria-label="Cerrar">&#10005;</button>' +
      '<div class="ig-caja"><div class="ig-zona"><div class="ig-escena"></div>' +
      '<button type="button" class="ig-ant" aria-label="Foto anterior">&#8249;</button><button type="button" class="ig-sig" aria-label="Foto siguiente">&#8250;</button></div>' +
      '<div class="ig-puntos" role="group" aria-label="Fotos de la galería"></div>' +
      '<div class="ig-info" tabindex="0" role="group" aria-label="Pie de la foto"><p class="ig-texto"></p><p class="ig-cuando"></p><p class="ig-enlaces"></p><p class="sr ig-estado" aria-live="polite"></p></div></div>';
    document.body.appendChild(d);
    var pt = d.querySelector('.ig-puntos');
    if (datos.length <= 16) datos.forEach(function(_, n){
      var b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-label', 'Ir a la foto ' + (n + 1));
      b.addEventListener('click', function(){ p = n; pinta(); }); pt.appendChild(b);
    });
    d.querySelector('.ig-cerrar').addEventListener('click', function(){ d.close(); });
    d.querySelector('.ig-ant').addEventListener('click', function(){ paso(-1); });
    d.querySelector('.ig-sig').addEventListener('click', function(){ paso(1); });
    d.addEventListener('keydown', function(e){
      if (e.key === 'ArrowLeft') { e.preventDefault(); paso(-1); }
      if (e.key === 'ArrowRight') { e.preventDefault(); paso(1); }
    });
    var x0 = null, y0 = null, es = d.querySelector('.ig-escena');
    es.addEventListener('touchstart', function(e){ x0 = e.touches.length === 1 ? e.touches[0].clientX : null; y0 = x0 === null ? null : e.touches[0].clientY; }, {passive: true});
    es.addEventListener('touchend', function(e){
      if (x0 === null) return;
      var dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0; x0 = null;
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) paso(dx < 0 ? 1 : -1);
    }, {passive: true});
    d.addEventListener('close', function(){ d.querySelector('.ig-escena').textContent = ''; document.documentElement.classList.remove('ig-abierto'); if (origen) origen.focus(); });
  }
  function pinta(){
    var x = datos[p], es = d.querySelector('.ig-escena'), im = document.createElement('img');
    im.src = x.src; im.alt = x.alt; if (x.w) { im.width = x.w; im.height = x.h; }
    es.textContent = ''; es.appendChild(im);
    d.querySelector('.ig-texto').textContent = x.pie;
    d.querySelector('.ig-cuando').textContent = 'Crédito: ' + x.credito + '.';
    var en = d.querySelector('.ig-enlaces'); en.textContent = '';
    if (x.ev) { var a = document.createElement('a'); a.href = x.ev; a.className = 'ig-ver'; a.textContent = 'Ver el evento: ' + x.evn; en.appendChild(a); }
    [].forEach.call(d.querySelector('.ig-puntos').children, function(b, n){ if (n === p) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); });
    d.querySelector('.ig-estado').textContent = 'Foto ' + (p + 1) + ' de ' + datos.length;
    d.querySelector('.ig-ant').disabled = p === 0; d.querySelector('.ig-sig').disabled = p === datos.length - 1;
    if (document.activeElement && document.activeElement.disabled) d.querySelector('.ig-cerrar').focus();
    var sg = datos[p + 1]; if (sg) { var pre = new Image(); pre.src = sg.src; }
  }
  function paso(s){ var n = p + s; if (n < 0 || n >= datos.length) return; p = n; pinta(); }
  enlaces.forEach(function(a, n){ a.addEventListener('click', function(e){
    if (e.ctrlKey || e.metaKey || e.shiftKey) return;
    e.preventDefault(); if (!d) crea(); origen = a; p = n; d.showModal(); document.documentElement.classList.add('ig-abierto'); pinta();
  }); });
})();
