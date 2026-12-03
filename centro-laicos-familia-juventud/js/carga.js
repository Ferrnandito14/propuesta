(function(){
  /* Imágenes: se piden con antelación (antes de llegar a la pantalla) y, ya cargada la página, en reposo y de la más cercana a la más lejana.
     Cada imagen se ve primero sobre un fondo azul suave con su caja ya reservada y entra con un fundido corto. Sin JavaScript se ven igual (carga diferida nativa). */
  var todas = [].slice.call(document.querySelectorAll('img[loading="lazy"]')).filter(function(i){ return !i.closest('.hero-full'); });
  if (!todas.length) return;
  var cn = navigator.connection || {};
  var ahorro = !!(cn.saveData || /(^|-)2g$/.test(cn.effectiveType || ''));
  var pend = [];

  function listo(e){
    var i = e.target; i.classList.remove('pend'); i.classList.add('listo');
    var m = i.__caja; if (m) setTimeout(function(){ m.classList.remove('ph'); m.style.borderRadius = ''; }, 400);
    enVuelo = Math.max(0, enVuelo - 1);
  }
  var enVuelo = 0;

  todas.forEach(function(i){
    if (i.complete && i.naturalWidth) return;
    var p = i.parentElement, ri = i.getBoundingClientRect(), caja = null;
    if (p && !p.matches('picture')) {
      var rp = p.getBoundingClientRect(), d = getComputedStyle(p).display;
      if (/^(block|flex|grid|inline-block|list-item)$/.test(d) && Math.abs(rp.width - ri.width) < 2 && Math.abs(rp.height - ri.height) < 2) caja = p;
    }
    if (caja) {
      var r = getComputedStyle(i).borderRadius; caja.classList.add('ph'); if (r && r !== '0px') caja.style.borderRadius = r;
      i.__caja = caja; i.classList.add('pend', 'fx');
    } else { i.classList.add('phi'); }
    i.addEventListener('load', listo); i.addEventListener('error', listo);
    pend.push(i);
  });

  function pide(i){ if (i.loading !== 'eager') { i.loading = 'eager'; enVuelo++; } }

  /* 1) Una vez cargada la página: las que están a menos de ~2 pantallas del borde visible se piden antes de llegar (así la carga inicial no pesa más) */
  function vigila(){
    if (!('IntersectionObserver' in window)) return;
    var io = new IntersectionObserver(function(es){ es.forEach(function(e){ if (e.isIntersecting) { io.unobserve(e.target); pide(e.target); } }); }, {rootMargin: '1600px 0px'});
    pend.forEach(function(i){ io.observe(i); });
  }

  /* 2) Cargada la página, en reposo y de la más cercana a la más lejana (no con Save-Data ni 2g) */
  var cola = null, idle = window.requestIdleCallback || function(f){ return setTimeout(f, 200); };
  function ordena(){
    var y = window.innerHeight / 2;
    cola = pend.filter(function(i){ return i.loading !== 'eager' && !(i.complete && i.naturalWidth); })
      .map(function(i){ return [Math.abs(i.getBoundingClientRect().top - y) - (i.classList.contains('vid-portada') ? 800 : 0), i]; })
      .sort(function(a, b){ return a[0] - b[0]; }).map(function(a){ return a[1]; });
  }
  function tanda(){
    if (!cola.length) return;
    if (enVuelo >= 2) { setTimeout(function(){ idle(tanda); }, 300); return; }
    var i = cola.shift(); pide(i); idle(tanda);
  }
  function arranca(){
    vigila(); if (ahorro) return;
    setTimeout(function(){
      /* las portadas de video van primero (son pocas y livianas), de la más cercana a la más lejana */
      pend.filter(function(i){ return i.classList.contains('vid-portada'); })
        .sort(function(a, b){ return Math.abs(a.getBoundingClientRect().top) - Math.abs(b.getBoundingClientRect().top); })
        .forEach(function(i){ i.loading = 'eager'; });
      ordena(); idle(tanda);
    }, 600);
  }
  var rep = 0;
  window.addEventListener('scroll', function(){ if (cola && !rep) { rep = 1; setTimeout(function(){ rep = 0; ordena(); }, 400); } }, {passive: true});
  if (document.readyState === 'complete') arranca(); else window.addEventListener('load', arranca);
})();
