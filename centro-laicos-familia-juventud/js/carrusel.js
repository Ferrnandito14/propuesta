(function(){
  /* Carrusel de fotos de Inicio: marcos tipo polaroid en una pista con scroll-snap. Cambia solo cada 5 s (tras 1 s en la página),
     empieza por una foto distinta en cada visita (la elige un script en la página) y se detiene con el cursor o el foco encima
     y mientras se desliza con el dedo. Con movimiento reducido o ahorro de datos no cambia solo. Sin JavaScript se desliza a mano. */
  var car = document.querySelector('.car');
  if (!car) return;
  var v = car.querySelector('.car-v'), d = [].slice.call(car.querySelectorAll('.car-d')), n = d.length;
  var bP = car.querySelector('.car-pausa'), i = typeof window.__carIni === 'number' ? window.__carIni : 0;
  var reducido = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var ahorro = navigator.connection && navigator.connection.saveData;
  var pausaManual = !!(reducido || ahorro), encima = false, conFoco = false, tocando = false, timer = null, esperaScroll = null;

  function carga(k){
    k = (k + n) % n;
    var m = d[k].querySelector('img');
    if (m && m.getAttribute('data-src')) {
      if (m.getAttribute('data-srcset')) { m.srcset = m.getAttribute('data-srcset'); m.removeAttribute('data-srcset'); }
      m.src = m.getAttribute('data-src'); m.removeAttribute('data-src');
    }
  }
  function marca(k){
    i = (k + n) % n;
    d.forEach(function(x, j){ x.classList.toggle('act', j === i); });
    carga(i); carga(i + 1); carga(i - 1);
  }
  function centra(k, suave){
    var x = d[k];
    v.scrollTo({ left: x.offsetLeft - (v.clientWidth - x.offsetWidth) / 2, behavior: (suave && !reducido) ? 'smooth' : 'auto' });
  }
  function ir(k, suave){ marca(k); centra(i, suave); }
  function corre(){ return !pausaManual && !encima && !conFoco && !tocando && !document.hidden; }
  function arranca(){ clearInterval(timer); timer = setInterval(function(){ if (corre()) ir(i + 1, true); }, 5000); }
  function etiqueta(){ bP.textContent = pausaManual ? 'Reanudar' : 'Pausar'; bP.setAttribute('aria-pressed', pausaManual ? 'true' : 'false'); }
  function masCercana(){
    var centro = v.scrollLeft + v.clientWidth / 2, mejor = 0, dist = 1e9;
    d.forEach(function(x, j){ var c = x.offsetLeft + x.offsetWidth / 2, dd = Math.abs(c - centro); if (dd < dist) { dist = dd; mejor = j; } });
    return mejor;
  }

  marca(i); etiqueta();
  v.addEventListener('scroll', function(){
    clearTimeout(esperaScroll);
    esperaScroll = setTimeout(function(){ var k = masCercana(); if (k !== i) marca(k); }, 120);
  }, {passive: true});
  v.addEventListener('touchstart', function(){ tocando = true; }, {passive: true});
  v.addEventListener('touchend', function(){ setTimeout(function(){ tocando = false; }, 1500); }, {passive: true});
  bP.addEventListener('click', function(){ pausaManual = !pausaManual; etiqueta(); if (!pausaManual) arranca(); });
  car.querySelector('.car-ant').addEventListener('click', function(){ ir(i - 1, true); });
  car.querySelector('.car-sig').addEventListener('click', function(){ ir(i + 1, true); });
  car.addEventListener('mouseenter', function(){ encima = true; });
  car.addEventListener('mouseleave', function(){ encima = false; });
  car.addEventListener('focusin', function(){ conFoco = true; });
  car.addEventListener('focusout', function(e){ if (!car.contains(e.relatedTarget)) conFoco = false; });
  car.addEventListener('keydown', function(e){
    if (e.key === 'ArrowLeft') { e.preventDefault(); ir(i - 1, true); }
    if (e.key === 'ArrowRight') { e.preventDefault(); ir(i + 1, true); }
  });
  if (!reducido && !ahorro) setTimeout(arranca, 1000);
})();
