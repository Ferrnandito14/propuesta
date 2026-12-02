(function(){
  /* Visor propio: todas las imágenes y videos están alojados en este sitio y solo se carga la publicación abierta.
     Sin JavaScript, cada miniatura abre la publicación en Instagram. */
  var posts = [].slice.call(document.querySelectorAll('.ig-post')), d = document.querySelector('.ig-visor');
  var mas = document.querySelector('.ig-mas');
  if (mas) {
    var ocultos = [].slice.call(document.querySelectorAll('.ig-grid li[data-extra]'));
    ocultos.forEach(function(li){ li.hidden = true; });
    mas.hidden = !ocultos.length;
    mas.addEventListener('click', function(){
      var tanda = ocultos.splice(0, 12);
      tanda.forEach(function(li){ li.hidden = false; });
      if (tanda[0]) tanda[0].querySelector('a').focus();
      mas.hidden = !ocultos.length;
    });
  }
  if (!d || !posts.length || typeof d.showModal !== 'function') return;
  var datos = JSON.parse(document.getElementById('ig-datos').textContent);
  var escena = d.querySelector('.ig-escena'), pie = d.querySelector('.ig-texto'), fecha = d.querySelector('.ig-cuando');
  var ver = d.querySelector('.ig-ver'), falta = d.querySelector('.ig-falta'), puntos = d.querySelector('.ig-puntos'), estado = d.querySelector('.ig-estado');
  var ant = d.querySelector('.ig-ant'), sig = d.querySelector('.ig-sig');
  var p = 0, m = 0, origen = null;

  function suelta(){
    var v = escena.querySelector('video');
    if (v) { v.pause(); v.removeAttribute('src'); v.load(); }
    escena.textContent = '';
  }
  function precarga(){
    var x = datos[p], sigue = x.medios[m + 1];
    if (!sigue && datos[p + 1]) sigue = datos[p + 1].medios[0];
    if (sigue) { var i = new Image(); i.src = sigue.v ? sigue.poster : sigue.src; }
  }
  function pinta(){
    var x = datos[p], md = x.medios[m], el;
    suelta();
    if (md.v) {
      el = document.createElement('video');
      el.controls = true; el.preload = 'metadata'; el.setAttribute('playsinline', ''); el.poster = md.poster; el.src = md.v;
      el.setAttribute('aria-label', x.texto);
    } else {
      el = document.createElement('img');
      el.src = md.src; el.alt = x.texto + (x.medios.length > 1 ? ' (imagen ' + (m + 1) + ' de ' + x.medios.length + ')' : '');
      if (md.w) { el.width = md.w; el.height = md.h; if (md.w <= 720) el.style.cssText = 'position:absolute;inset:0;margin:auto;width:' + md.w + 'px;height:' + md.h + 'px;max-width:100%;max-height:100%;object-fit:contain'; }
    }
    escena.appendChild(el);
    fecha.textContent = x.fecha; pie.textContent = x.texto; ver.href = x.url;
    falta.hidden = !x.falta; falta.textContent = x.falta || '';
    if (puntos.childElementCount !== (x.medios.length > 1 ? x.medios.length : 0)) {
      puntos.textContent = '';
      if (x.medios.length > 1) x.medios.forEach(function(_, n){
        var b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-label', 'Ir a la imagen ' + (n + 1));
        b.addEventListener('click', function(){ m = n; pinta(); });
        puntos.appendChild(b);
      });
    }
    [].forEach.call(puntos.children, function(b, n){ if (n === m) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); });
    estado.textContent = 'Publicación ' + (p + 1) + ' de ' + datos.length + (x.medios.length > 1 ? ', imagen ' + (m + 1) + ' de ' + x.medios.length : '');
    ant.disabled = p === 0 && m === 0;
    sig.disabled = p === datos.length - 1 && m === x.medios.length - 1;
    if (document.activeElement && document.activeElement.disabled) d.querySelector('.ig-cerrar').focus();
    precarga();
  }
  function paso(s){
    var x = datos[p];
    if (m + s >= 0 && m + s < x.medios.length) m += s;
    else if (datos[p + s]) { p += s; m = s > 0 ? 0 : datos[p].medios.length - 1; }
    else return;
    pinta();
  }
  posts.forEach(function(a, n){ a.addEventListener('click', function(e){
    if (e.ctrlKey || e.metaKey || e.shiftKey) return;
    e.preventDefault(); origen = a; p = n; m = 0; puntos.textContent = ''; d.showModal(); document.documentElement.classList.add('ig-abierto'); pinta();
  }); });
  d.querySelector('.ig-cerrar').addEventListener('click', function(){ d.close(); });
  ant.addEventListener('click', function(){ paso(-1); });
  sig.addEventListener('click', function(){ paso(1); });
  d.addEventListener('keydown', function(e){
    if (e.target.tagName === 'VIDEO') return; /* en el video, las flechas adelantan y retroceden */
    if (e.key === 'ArrowLeft') { e.preventDefault(); paso(-1); }
    if (e.key === 'ArrowRight') { e.preventDefault(); paso(1); }
  });
  var x0 = null, y0 = null;
  escena.addEventListener('touchstart', function(e){ x0 = e.touches.length === 1 ? e.touches[0].clientX : null; y0 = x0 === null ? null : e.touches[0].clientY; }, {passive: true});
  escena.addEventListener('touchend', function(e){
    if (x0 === null) return;
    var dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0; x0 = null;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) paso(dx < 0 ? 1 : -1);
  }, {passive: true});
  d.addEventListener('close', function(){ suelta(); document.documentElement.classList.remove('ig-abierto'); if (origen) origen.focus(); });
})();
