(function(){
  /* Portada: fotos del Centro a pantalla completa que cambian solas cada 10 s por fundido (0,8 s). Empieza por una foto distinta en cada
     visita (la elige un script en la página) y no rota hasta pasar 1 s. Se detiene con cursor o foco. Con movimiento reducido o
     ahorro de datos queda fija con sus controles. Sin JavaScript se ve la primera foto. */
  var raiz = document.querySelector('.hero-full');
  if (!raiz) return;
  var d = [].slice.call(raiz.querySelectorAll('.hf-d')), pies = [].slice.call(raiz.querySelectorAll('.hf-pie-t')), n = d.length;
  var bP = raiz.querySelector('.car-pausa'), vivo = raiz.querySelector('.hf-pies'), cab = document.querySelector('header.site');
  var i = typeof window.__carIni === 'number' ? window.__carIni : 0;
  var reducido = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var ahorro = navigator.connection && navigator.connection.saveData;
  var pausaManual = !!(reducido || ahorro), encima = false, conFoco = false, timer = null;

  function carga(k){
    k = (k + n) % n;
    [].forEach.call(d[k].querySelectorAll('img[data-src]'), function(m){
      if (m.getAttribute('data-srcset')) { m.srcset = m.getAttribute('data-srcset'); m.removeAttribute('data-srcset'); }
      m.src = m.getAttribute('data-src'); m.removeAttribute('data-src');
    });
  }
  function ir(k){
    i = (k + n) % n;
    d.forEach(function(x, j){ x.classList.toggle('act', j === i); x.setAttribute('aria-hidden', j === i ? 'false' : 'true'); pies[j].classList.toggle('act', j === i); });
    carga(i); carga(i + 1);
  }
  var hastaToque = 0;
  function corre(){ return !pausaManual && !encima && !conFoco && !document.hidden && Date.now() > hastaToque; }
  function arranca(){ clearInterval(timer); timer = setInterval(function(){ if (corre()) ir(i + 1); }, 10000); }
  function etiqueta(){
    bP.textContent = pausaManual ? 'Reanudar' : 'Pausar'; bP.setAttribute('aria-pressed', pausaManual ? 'true' : 'false'); bP.setAttribute('aria-label', pausaManual ? 'Reanudar el cambio de fotos' : 'Pausar el cambio de fotos');
    vivo.setAttribute('aria-live', pausaManual ? 'polite' : 'off');
  }

  ir(i); etiqueta();
  bP.addEventListener('click', function(){ pausaManual = !pausaManual; conFoco = false; etiqueta(); if (!pausaManual) arranca(); });
  raiz.querySelector('.car-ant').addEventListener('click', function(){ ir(i - 1); });
  raiz.querySelector('.car-sig').addEventListener('click', function(){ ir(i + 1); });
  /* táctil: tocar detiene el cambio unos segundos; deslizar con el dedo pasa a la foto anterior o siguiente */
  var x0 = null, y0 = null;
  raiz.addEventListener('touchstart', function(e){ var t = e.touches[0]; x0 = t.clientX; y0 = t.clientY; hastaToque = Date.now() + 10000; }, {passive: true});
  raiz.addEventListener('touchend', function(e){
    if (x0 === null) return; var t = e.changedTouches[0], dx = t.clientX - x0, dy = t.clientY - y0; x0 = null;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.5) ir(dx < 0 ? i + 1 : i - 1);
  }, {passive: true});
  raiz.addEventListener('mouseenter', function(){ encima = true; });
  raiz.addEventListener('mouseleave', function(){ encima = false; });
  raiz.addEventListener('focusin', function(e){ conFoco = !(e.target === bP); });
  raiz.addEventListener('focusout', function(e){ if (!raiz.contains(e.relatedTarget)) conFoco = false; });
  raiz.addEventListener('keydown', function(e){
    if (e.key === 'ArrowLeft') { e.preventDefault(); ir(i - 1); }
    if (e.key === 'ArrowRight') { e.preventDefault(); ir(i + 1); }
  });
  if (!reducido && !ahorro) setTimeout(arranca, 1000);

  /* menú transparente sobre la foto; sólido al bajar */
  if (cab) {
    var sol = function(){ cab.classList.toggle('solido', (window.scrollY || 0) > 40); };
    sol(); window.addEventListener('scroll', sol, {passive: true});
  }
})();
